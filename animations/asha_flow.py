from manim import *


class AshaKolamFlow(Scene):
    def construct(self):
        self.camera.background_color = "#FAF7F5"

        red = "#B3121B"
        ink = "#1F1A1A"
        soft = "#E8DCD9"

        # Outer Laal Paar inspired double frame
        outer_ring = Circle(radius=2.2, color=red, stroke_width=4)
        inner_ring = Circle(radius=1.85, color=soft, stroke_width=2)

        # Kolam-style 4-dot & diamond motif
        dots = VGroup(*[
            Dot(point=p, radius=0.08, color=red)
            for p in [UP * 1.1, RIGHT * 1.1, DOWN * 1.1, LEFT * 1.1]
        ])
        diamond = Polygon(
            UP * 1.1, RIGHT * 1.1, DOWN * 1.1, LEFT * 1.1,
            color=ink, stroke_width=2.5
        )

        # 3-step labels: Speak -> Structure -> Follow-up
        step1 = Text("1. Speak", font_size=28, color=ink, weight=BOLD).shift(LEFT * 3.8 + DOWN * 2.7)
        step2 = Text("2. Structure", font_size=28, color=red, weight=BOLD).shift(DOWN * 2.7)
        step3 = Text("3. Follow-up", font_size=28, color=ink, weight=BOLD).shift(RIGHT * 3.8 + DOWN * 2.7)
        steps = VGroup(step1, step2, step3)

        center_label = Text("ASHA Voice", font_size=34, color=red, weight=BOLD)

        self.play(
            Create(outer_ring),
            Create(inner_ring),
            run_time=0.9,
            rate_func=smooth,
        )
        self.play(
            LaggedStart(*[FadeIn(d, scale=0.5) for d in dots], lag_ratio=0.15),
            Create(diamond),
            run_time=0.9,
        )
        self.play(
            Write(center_label),
            LaggedStart(*[FadeIn(s, shift=UP * 0.2) for s in steps], lag_ratio=0.2),
            run_time=1.0,
        )
        self.play(
            Rotate(diamond, angle=PI / 2, rate_func=smooth),
            outer_ring.animate.scale(1.04),
            run_time=1.1,
        )
        self.wait(0.6)
