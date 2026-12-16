from manim import *


class AshaKolamFlow(Scene):
    def construct(self):
        self.camera.background_color = "#FAF7F5"

        red = "#B3121B"
        ink = "#1F1A1A"
        soft = "#E8DCD9"

        # Outer Laal Paar inspired double frame
        outer_ring = Circle(radius=2.35, color=red, stroke_width=4)
        inner_ring = Circle(radius=2.0, color=soft, stroke_width=2)

        # Durga Eye Emblem in center
        crown_xs = [-1.15, -0.38, 0.38, 1.15]
        crown_ys = [0.9, 1.08, 1.08, 0.9]
        triangles = VGroup()
        crown_dots = VGroup()
        for x, y in zip(crown_xs, crown_ys):
            tri = Polygon(
                [x - 0.28, y - 0.25, 0],
                [x, y + 0.28, 0],
                [x + 0.28, y - 0.25, 0],
                color=ink,
                stroke_width=3,
            )
            dot = Dot([x, y + 0.45, 0], radius=0.075, color=red)
            triangles.add(tri)
            crown_dots.add(dot)

        brow_left = ArcBetweenPoints([-1.4, 0.38, 0], [-0.26, 0.56, 0], angle=-0.22, color=ink, stroke_width=3.5)
        brow_right = ArcBetweenPoints([0.26, 0.56, 0], [1.4, 0.38, 0], angle=-0.22, color=ink, stroke_width=3.5)
        bindi = Dot([0, 0.56, 0], radius=0.09, color=red)

        top_lid = ArcBetweenPoints([-1.25, -0.05, 0], [1.25, -0.05, 0], angle=-0.75, color=ink, stroke_width=4)
        bot_lid = ArcBetweenPoints([-1.25, -0.05, 0], [1.25, -0.05, 0], angle=0.75, color=ink, stroke_width=4)
        iris = Circle(radius=0.38, color=ink, stroke_width=3.5).shift(DOWN * 0.05)
        pupil = Dot([0, -0.05, 0], radius=0.2, color=ink)
        glint = Dot([-0.08, 0.03, 0], radius=0.06, color="#FAF7F5")

        petals = VGroup(
            Ellipse(width=0.14, height=0.34, color=red, fill_opacity=1).shift(DOWN * 0.88),
            Ellipse(width=0.14, height=0.28, color=red, fill_opacity=1).rotate(0.55).shift(DOWN * 0.84 + LEFT * 0.24),
            Ellipse(width=0.14, height=0.28, color=red, fill_opacity=1).rotate(-0.55).shift(DOWN * 0.84 + RIGHT * 0.24),
        )

        durga_eye = VGroup(
            triangles, crown_dots, brow_left, brow_right, bindi,
            top_lid, bot_lid, iris, pupil, glint, petals
        ).scale(0.85).shift(UP * 0.2)

        # 3-step labels
        step1 = Text("1. Upload Form", font_size=26, color=ink, weight=BOLD).shift(LEFT * 3.8 + DOWN * 2.85)
        step2 = Text("2. Speak Blanks", font_size=26, color=red, weight=BOLD).shift(DOWN * 2.85)
        step3 = Text("3. Export PDF/DOCX", font_size=26, color=ink, weight=BOLD).shift(RIGHT * 3.8 + DOWN * 2.85)
        steps = VGroup(step1, step2, step3)

        self.play(Create(outer_ring), Create(inner_ring), run_time=0.8)
        self.play(
            Create(top_lid),
            Create(bot_lid),
            Create(iris),
            FadeIn(pupil, glint),
            run_time=0.9,
        )
        self.play(
            Create(brow_left),
            Create(brow_right),
            FadeIn(bindi, scale=0.6),
            LaggedStart(*[Create(t) for t in triangles], lag_ratio=0.1),
            LaggedStart(*[FadeIn(d, scale=0.5) for d in crown_dots], lag_ratio=0.1),
            FadeIn(petals, shift=UP * 0.1),
            run_time=1.0,
        )
        self.play(
            LaggedStart(*[FadeIn(s, shift=UP * 0.18) for s in steps], lag_ratio=0.2),
            outer_ring.animate.scale(1.03),
            run_time=0.9,
        )
        self.wait(0.8)
