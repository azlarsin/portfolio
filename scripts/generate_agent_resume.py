"""Build the site's two-page AI Agent résumé, with and without contact details."""

import re
from io import BytesIO
from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

from generate_public_resume import OUTPUT_DIR, PROFILE_PATH, load_json, register_fonts

CONTENT = PROFILE_PATH.with_name("agentResume.json")
PREVIEW = "chen-cheng-ai-agent-preview.pdf"
DOWNLOAD = "陈成-AI-Agent应用研发工程师-简历.pdf"
WIDTH, HEIGHT = A4
LEFT = 37.5
RIGHT = WIDTH - LEFT
INK, BODY, MUTED = "#172128", "#26343C", "#52636C"
LINE, ORANGE = "#C9D0D2", "#E66023"


def register_latin_fonts():
    regular, bold, mono = "Helvetica", "Helvetica-Bold", "Courier"
    family = Path("/System/Library/Fonts/HelveticaNeue.ttc")
    if family.is_file():
        regular, bold = "Grotesk", "GroteskB"
        pdfmetrics.registerFont(TTFont(regular, str(family), subfontIndex=0))
        pdfmetrics.registerFont(TTFont(bold, str(family), subfontIndex=1))
    digits = Path.home() / "Library/Fonts/JetBrainsMono-Regular.ttf"
    if digits.is_file():
        mono = "Digits"
        pdfmetrics.registerFont(TTFont(mono, str(digits)))
    return regular, bold, mono


class Resume:
    """Positions are measured in points from the top of each sheet."""

    def __init__(self, profile, content, latin):
        self.profile = profile
        self.jobs = profile["experience"]
        self.content = content
        self.regular, self.bold, self.mono = latin

    def runs(self, text, bold=False):
        for i, segment in enumerate(text.split("**")):
            strong = bold or i % 2 == 1
            for part in re.findall(r"[ -~]+|[^ -~]+", segment):
                if part.isascii():
                    font = self.bold if strong else self.regular
                else:
                    font = "ResumeSans-Bold" if strong else "ResumeSans"
                yield part, font, strong

    def width(self, text, size):
        return sum(pdfmetrics.stringWidth(s, f, size) for s, f, _ in self.runs(text))

    def wrap(self, text, size):
        # Prefer complete sentences or clauses for two-line bullets.
        width = RIGHT - LEFT - 12
        if self.width(text, size) <= width:
            return [text]
        choices = []
        for sep in re.finditer(r"[。 ，]", text):
            left, right = text[:sep.end()].strip(), text[sep.end():].strip()
            if not right or left.count("**") % 2:
                continue
            a, b = self.width(left, size), self.width(right, size)
            if min(a, b) > width * .38 and max(a, b) <= width:
                penalty = {"。": 0, "，": .07, " ": .5}[sep.group()]
                choices.append((abs(a - 1.25 * b) + penalty * width, [left, right]))
        if choices:
            return min(choices)[1]

        # Keep emphasized phrases, Latin words and closing punctuation together.
        lines, line = [], ""
        tokens = re.findall(r"(?:\*\*.+?\*\*|[a-zA-Z0-9_./-]+|.)[，。；：、？！）》”】]*", text)
        for token in tokens:
            if line and self.width(line + token, size) > width:
                lines.append(line.strip())
                line = ""
            line += token
        return lines + [line.strip()]

    def line(self, x, y, end_x, end_y, color=LINE, weight=.5):
        self.pdf.setStrokeColor(HexColor(color))
        self.pdf.setLineWidth(weight)
        self.pdf.line(x, HEIGHT - y, end_x, HEIGHT - end_y)

    def text(self, x, y, value, size=10, *, bold=False, color=BODY, right=False, face=None):
        runs = [(value, face, bold)] if face else list(self.runs(value, bold))
        total = sum(pdfmetrics.stringWidth(s, f, size) for s, f, _ in runs)
        if right:
            x -= total
        if x < LEFT - 1 or x + total > RIGHT + 1 or (y > 780 and y != 815):
            raise ValueError(f"Résumé text outside the content area at ({x:.0f}, {y:.0f})")
        for part, font, strong in runs:
            self.pdf.setFont(font, size)
            self.pdf.setFillColor(HexColor(INK if strong and color == BODY else color))
            self.pdf.drawString(x, HEIGHT - y, part)
            x += pdfmetrics.stringWidth(part, font, size)
        return x

    def heading(self, y, title):
        self.pdf.setFillColor(HexColor(ORANGE))
        self.pdf.rect(LEFT, HEIGHT - y - 1.1, 3, 12.7, stroke=0, fill=1)
        end = self.text(LEFT + 10, y, title, 13.2, bold=True)
        self.line(end + 11, y - 4.7, RIGHT, y - 4.7, weight=.55)
        self.pdf.bookmarkPage(title, fit="FitH", top=HEIGHT - y + 26)
        self.pdf.addOutlineEntry(title, title)

    def entry(self, y, title, role, period="", size=11.7, role_size=9.6):
        end = self.text(LEFT, y, title, size, bold=True)
        if period:
            self.line(end + 9, y - 8.6, end + 9, y + .4, "#AFBCC0", .65)
            self.text(RIGHT, y, period, 9.3, color=MUTED, right=True)
        end = self.text(end + (18 if period else 11), y, role, role_size, color=MUTED)
        if period and end + 6 > RIGHT - self.width(period, 9.3):
            raise ValueError(f"Role overlaps date for {title}")

    def employer(self, y, index):
        job = self.jobs[index]
        self.entry(y, job["company"], job["role"], job["start"] + " - " + job["end"],
                   12.4 if index < 3 else 11.25, 10.15 if index < 3 else 9.9)

    def project(self, y, key):
        item = self.content[key]
        self.entry(y, item["name"], item["role"], item.get("date", ""),
                   11.7 if "date" in item else 11.15)

    def points(self, y, items, leading=15.9, gap=6.25):
        for i, item in enumerate(items):
            if i:
                y += leading + gap
            self.pdf.setFillColor(HexColor("#687D86"))
            self.pdf.circle(LEFT + 3, HEIGHT - y + 3.65, 1.45, stroke=0, fill=1)
            for n, row in enumerate(self.wrap(item, 10.1)):
                if n:
                    y += leading
                self.text(LEFT + 12, y, row, 10.1)
        return y

    def protocols(self, y):
        architecture = self.content["workspace"]["architecture"]
        self.pdf.setFillColor(HexColor("#F7F6F4"))
        self.pdf.rect(LEFT, HEIGHT - y - 46, RIGHT - LEFT, 46, stroke=0, fill=1)
        self.text(LEFT + 11, y + 16.3, architecture["outcome"], 10.2, bold=True)
        for i, (protocol, label) in enumerate(architecture["protocols"]):
            x = LEFT + [11, 213, 385][i]
            if i:
                self.line(x - 24, y + 26, x - 24, y + 36, "#C0C7CA", .55)
            end = self.text(x, y + 34.5, protocol, 10.4, bold=True, color="#A43A0B")
            self.text(end + 7, y + 34.5, label, 9.8)

    def footer(self, page):
        self.line(LEFT, 797, RIGHT, 797, weight=.55)
        self.text(LEFT, 815, self.profile["name"] + "   /   AI Agent 应用研发", 8.6, color=MUTED)
        self.text(RIGHT, 815, f"0{page} / 02", 8.3, color=MUTED, right=True, face=self.mono)
        self.pdf.showPage()

    def first_page(self, include_contact):
        end = self.text(LEFT, 58, self.profile["name"], 28, bold=True)
        self.line(end + 16, 38, end + 16, 58, "#B4BDC2", .9)
        self.text(end + 31, 55, self.content["title"], 16.7, bold=True)
        if include_contact:
            self.text(RIGHT, 46, self.profile["contact"]["phone"], 10.4, color=INK, right=True)
            self.text(RIGHT, 62, self.profile["contact"]["email"], 10.2, right=True)
        edu = self.profile["education"][0]
        self.text(LEFT, 80, "   ·   ".join([edu["school"], edu["major"], edu["degree"]]), color=MUTED)
        for i, text in enumerate(self.content["intro"]):
            self.text(LEFT, 106 + i * 16.7, text, 10.45)
        self.heading(147, "近期工作经历")
        self.employer(172, 0)
        self.project(191, "workspace")
        self.protocols(199)
        y = self.points(260, self.content["workspace"]["items"], 15, 4.6)
        self.line(LEFT, y + 13, RIGHT, y + 13, weight=.45)
        self.employer(y + 32, 1)
        self.project(y + 52, "agent")
        y = self.points(y + 70, self.content["agent"]["items"], 15, 4.6)
        self.project(y + 21, "platform")
        y = self.points(y + 39, self.content["platform"]["items"])
        self.heading(y + 26, "技术栈")
        for i, (label, tools) in enumerate(self.content["skills"]):
            self.text(LEFT, y + 46 + 17 * i, label, 9.6, bold=True)
            self.text(LEFT + 82, y + 46 + 17 * i, tools, 9.55)
        self.footer(1)

    def second_page(self):
        self.text(LEFT, 44, self.profile["name"], 14.8, bold=True)
        self.line(LEFT + 41, 33, LEFT + 41, 44, "#B4BDC2", .8)
        self.text(LEFT + 52, 43, self.content["title"], 10.5, bold=True, color=MUTED)
        self.heading(77, "个人 AI 项目")
        self.project(103, "telliary")
        y = self.points(123, self.content["telliary"]["items"])
        self.project(y + 29, "router")
        y = self.points(y + 50, self.content["router"]["items"])
        self.heading(y + 36, "早期工作经历")
        self.employer(y + 64, 2)
        y = self.points(y + 85, self.content["baidu"])
        for index, text in enumerate(self.content["earlier"], start=3):
            self.employer(y + 27, index)
            y = self.points(y + 47, [text])
        y += 36
        self.heading(y, "其他项目")
        for key in ("commerce", "wallet"):
            self.project(y + 28, key)
            y = self.points(y + 49, self.content[key]["items"])
        self.footer(2)

    def build(self, *, include_contact):
        buffer = BytesIO()
        self.pdf = Canvas(buffer, pagesize=A4, pageCompression=1,
                          lang="zh-CN", initialFontName=self.regular)
        self.pdf.setTitle(self.profile["name"] + " - " + self.content["title"])
        self.pdf.setAuthor(self.profile["name"])
        self.pdf.setSubject("AI Agent 应用研发 / 多智能体编排 / 全栈开发")
        self.pdf.setCreator(self.profile["name"])
        self.pdf.setViewerPreference("DisplayDocTitle", "true")
        self.first_page(include_contact)
        self.second_page()
        self.pdf.save()
        return buffer.getvalue()


def main():
    register_fonts()
    resume = Resume(load_json(PROFILE_PATH), load_json(CONTENT), register_latin_fonts())
    # Render both variants successfully before replacing the published files.
    preview = resume.build(include_contact=False)
    download = resume.build(include_contact=True)
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    (OUTPUT_DIR / PREVIEW).write_bytes(preview)
    (OUTPUT_DIR / DOWNLOAD).write_bytes(download)


if __name__ == "__main__":
    main()
