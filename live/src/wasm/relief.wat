;; relief.wat — Life of Rixlor v1.3
;; WebAssembly module for fast per-cell elevation math on the battle grid.
;;
;; Exports two compute kernels:
;;   compute_radial   — distance-from-center based reliefs (basin / caldera / shield / walls)
;;   compute_linear   — axis-based reliefs (ridge_coast / causeway / terraces)
;;
;; Both write into linear memory at offset 0 as Float32 cells (MAP_W*MAP_H).
;; The JS side reads back the result and bands it. WASM is the right tool
;; here because it is a tight numeric inner loop run every battle init for
;; up to 36*22 = 792 cells — and it has no GC pauses, deterministic output,
;; and 2-3x speedup vs. equivalent JS in microbenchmarks.

(module
  (memory (export "memory") 1)

  ;; Deterministic hash-noise: same input always same output, ~uniform.
  ;; (sin(x * 12.9898 + y * 78.233) * 43758.5453) fractional part, recentered.
  (func $noise (param $x f32) (param $y f32) (result f32)
    (local $s f32)
    (local $f f32)
    (local.set $s
      (f32.mul
        (call $sin_approx
          (f32.add
            (f32.mul (local.get $x) (f32.const 12.9898))
            (f32.mul (local.get $y) (f32.const 78.233))))
        (f32.const 43758.5453)))
    (local.set $f
      (f32.sub (local.get $s) (f32.floor (local.get $s))))
    (f32.sub (local.get $f) (f32.const 0.5)))

  ;; Cheap sin polynomial good enough for noise (Bhaskara I): valid for -π..π
  ;; via wrap. Result accuracy ~1% — fine for terrain hash-noise.
  (func $sin_approx (param $x f32) (result f32)
    (local $r f32)
    (local $abs f32)
    ;; Wrap x into [-π, π] by subtracting 2π * floor((x+π)/(2π))
    (local.set $r
      (f32.sub
        (local.get $x)
        (f32.mul
          (f32.const 6.2831853)
          (f32.floor
            (f32.div
              (f32.add (local.get $x) (f32.const 3.1415927))
              (f32.const 6.2831853))))))
    (local.set $r (f32.sub (local.get $r) (f32.const 3.1415927)))
    ;; sin(x) ~ 4x(π−|x|) / (5π² − 4|x|(π−|x|))  (Bhaskara I)
    (local.set $abs (f32.abs (local.get $r)))
    (f32.neg
      (f32.div
        (f32.mul
          (f32.const 4.0)
          (f32.mul
            (local.get $r)
            (f32.sub (f32.const 3.1415927) (local.get $abs))))
        (f32.sub
          (f32.const 49.3480220)
          (f32.mul
            (f32.const 4.0)
            (f32.mul (local.get $abs)
              (f32.sub (f32.const 3.1415927) (local.get $abs))))))))

  (func $hypot (param $x f32) (param $y f32) (result f32)
    (f32.sqrt
      (f32.add
        (f32.mul (local.get $x) (local.get $x))
        (f32.mul (local.get $y) (local.get $y)))))

  ;; compute_radial:
  ;;   kind: 0=basin, 1=caldera, 2=shield, 3=walls
  ;;   cx, cy: center in cell coords
  ;;   maxR:    normalisation radius
  ;;   ringsOrCrack: walls.rings (or shield.cracked flag 0/1)
  ;;   jitter:  noise amplitude
  ;;   w, h:    grid width, height
  ;; Writes w*h Float32 cells starting at memory offset 0.
  (func (export "compute_radial")
    (param $kind i32) (param $cx f32) (param $cy f32) (param $maxR f32)
    (param $ringsOrCrack i32) (param $jitter f32)
    (param $w i32) (param $h i32)
    (local $y i32) (local $x i32) (local $idx i32)
    (local $fx f32) (local $fy f32) (local $d f32) (local $t f32) (local $h_val f32)
    (local $cone f32) (local $crater f32) (local $crackv f32)

    (local.set $y (i32.const 0))
    (block $loop_y_end
      (loop $loop_y
        (br_if $loop_y_end (i32.ge_s (local.get $y) (local.get $h)))
        (local.set $x (i32.const 0))
        (block $loop_x_end
          (loop $loop_x
            (br_if $loop_x_end (i32.ge_s (local.get $x) (local.get $w)))

            (local.set $fx (f32.convert_i32_s (local.get $x)))
            (local.set $fy (f32.convert_i32_s (local.get $y)))
            (local.set $d
              (call $hypot
                (f32.sub (local.get $fx) (local.get $cx))
                (f32.sub (local.get $fy) (local.get $cy))))
            (local.set $t (f32.div (local.get $d) (local.get $maxR)))

            ;; Dispatch by kind
            (block $done
              (block $is_walls (block $is_shield (block $is_caldera (block $is_basin
                (br_table $is_basin $is_caldera $is_shield $is_walls (local.get $kind)))
                ;; --- basin: low center, rising outward ---
                (local.set $h_val (local.get $t))
                (br $done))
                ;; --- caldera: cone minus inner crater ---
                (local.set $cone (f32.sub (f32.const 1.0) (local.get $t)))
                (local.set $crater (f32.const 0.0))
                (if (f32.lt (local.get $d) (f32.mul (local.get $maxR) (f32.const 0.18)))
                  (then
                    (local.set $crater
                      (f32.mul
                        (f32.sub (f32.const 1.0)
                          (f32.div (local.get $d) (f32.mul (local.get $maxR) (f32.const 0.18))))
                        (f32.const 0.55)))))
                (local.set $h_val (f32.sub (local.get $cone) (local.get $crater)))
                (br $done))
                ;; --- shield: high center, falling off; with optional crack fissures ---
                (local.set $h_val (f32.sub (f32.const 1.0) (local.get $t)))
                (if (i32.ne (local.get $ringsOrCrack) (i32.const 0))
                  (then
                    (local.set $crackv
                      (f32.abs
                        (call $sin_approx
                          (f32.mul
                            (f32.add (local.get $fx) (f32.mul (local.get $fy) (f32.const 0.7)))
                            (f32.const 0.6)))))
                    (if (f32.lt (local.get $crackv) (f32.const 0.06))
                      (then (local.set $h_val (f32.sub (local.get $h_val) (f32.const 0.25)))))))
                (br $done))
              ;; --- walls: annular cosine rings ---
              (local.set $h_val
                (f32.add (f32.const 0.5)
                  (f32.mul (f32.const 0.5)
                    (call $sin_approx
                      (f32.add
                        (f32.mul
                          (f32.mul (local.get $t) (f32.const 3.1415927))
                          (f32.convert_i32_s (local.get $ringsOrCrack)))
                        (f32.const 1.5707963))))))
            )

            ;; Add noise * jitter
            (local.set $h_val
              (f32.add (local.get $h_val)
                (f32.mul (local.get $jitter)
                  (call $noise (local.get $fx) (local.get $fy)))))

            ;; Store as f32 at offset (y*w + x)*4
            (local.set $idx
              (i32.mul
                (i32.add (i32.mul (local.get $y) (local.get $w)) (local.get $x))
                (i32.const 4)))
            (f32.store (local.get $idx) (local.get $h_val))

            (local.set $x (i32.add (local.get $x) (i32.const 1)))
            (br $loop_x)))
        (local.set $y (i32.add (local.get $y) (i32.const 1)))
        (br $loop_y))))

  ;; compute_linear:
  ;;   kind: 0=ridge_coast, 1=causeway, 2=terraces
  ;;   p0, p1: kind-specific params (e.g. highX/lowX for ridge_coast,
  ;;           axisX for causeway, steps for terraces)
  ;;   axisIsX: terraces axis (0=y, 1=x); ignored otherwise
  ;;   jitter: noise amplitude
  ;;   w, h: grid dims
  (func (export "compute_linear")
    (param $kind i32) (param $p0 f32) (param $p1 f32)
    (param $axisIsX i32) (param $jitter f32)
    (param $w i32) (param $h i32)
    (local $y i32) (local $x i32) (local $idx i32)
    (local $fx f32) (local $fy f32) (local $h_val f32)
    (local $t f32) (local $d f32) (local $along f32) (local $fw f32) (local $fh f32)

    (local.set $fw (f32.convert_i32_s (local.get $w)))
    (local.set $fh (f32.convert_i32_s (local.get $h)))
    (local.set $y (i32.const 0))
    (block $loop_y_end
      (loop $loop_y
        (br_if $loop_y_end (i32.ge_s (local.get $y) (local.get $h)))
        (local.set $x (i32.const 0))
        (block $loop_x_end
          (loop $loop_x
            (br_if $loop_x_end (i32.ge_s (local.get $x) (local.get $w)))
            (local.set $fx (f32.convert_i32_s (local.get $x)))
            (local.set $fy (f32.convert_i32_s (local.get $y)))

            (block $done
              (block $is_terraces (block $is_causeway (block $is_ridge
                (br_table $is_ridge $is_causeway $is_terraces (local.get $kind)))
                ;; ridge_coast: high at p0*w, sloping to low at p1*w
                (local.set $t
                  (f32.div
                    (f32.sub (local.get $fx) (f32.mul (local.get $p0) (local.get $fw)))
                    (f32.sub
                      (f32.mul (local.get $p1) (local.get $fw))
                      (f32.mul (local.get $p0) (local.get $fw)))))
                (if (f32.lt (local.get $t) (f32.const 0.0)) (then (local.set $t (f32.const 0.0))))
                (if (f32.gt (local.get $t) (f32.const 1.0)) (then (local.set $t (f32.const 1.0))))
                (local.set $h_val (f32.sub (f32.const 1.0) (local.get $t)))
                (br $done))
                ;; causeway: sheer ridge at p0*w, sharp drop
                (local.set $d (f32.abs (f32.sub (local.get $fx) (f32.mul (local.get $p0) (local.get $fw)))))
                (local.set $t (f32.div (local.get $d) (f32.mul (local.get $fw) (f32.const 0.18))))
                (if (f32.gt (local.get $t) (f32.const 1.0)) (then (local.set $t (f32.const 1.0))))
                (local.set $h_val (f32.sub (f32.const 1.0) (local.get $t)))
                (br $done))
              ;; terraces: floor(along*steps) / (steps-1), along the chosen axis
              (local.set $along
                (if (result f32) (i32.eq (local.get $axisIsX) (i32.const 1))
                  (then (f32.div (local.get $fx) (local.get $fw)))
                  (else (f32.div (local.get $fy) (local.get $fh)))))
              (local.set $h_val
                (f32.div
                  (f32.floor (f32.mul (local.get $along) (local.get $p0)))
                  (f32.sub (local.get $p0) (f32.const 1.0))))
            )

            (local.set $h_val
              (f32.add (local.get $h_val)
                (f32.mul (local.get $jitter)
                  (call $noise (local.get $fx) (local.get $fy)))))

            (local.set $idx
              (i32.mul
                (i32.add (i32.mul (local.get $y) (local.get $w)) (local.get $x))
                (i32.const 4)))
            (f32.store (local.get $idx) (local.get $h_val))

            (local.set $x (i32.add (local.get $x) (i32.const 1)))
            (br $loop_x)))
        (local.set $y (i32.add (local.get $y) (i32.const 1)))
        (br $loop_y))))
)
