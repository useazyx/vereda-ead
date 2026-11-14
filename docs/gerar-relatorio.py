"""Gera o PDF do relatório a partir do Markdown. Requer reportlab e Pillow."""
from pathlib import Path
from html import escape
from io import BytesIO
import re
import reportlab
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle, Image, Preformatted
from PIL import Image as PillowImage

ROOT = Path(__file__).resolve().parent
FONTS = Path(reportlab.__file__).parent / "fonts"
pdfmetrics.registerFont(TTFont("Body", str(FONTS / "Vera.ttf")))
pdfmetrics.registerFont(TTFont("BodyBold", str(FONTS / "VeraBd.ttf")))
pdfmetrics.registerFontFamily("Body", normal="Body", bold="BodyBold", italic="Body", boldItalic="BodyBold")
GREEN = colors.HexColor("#193f35")
LIGHT = colors.HexColor("#d5e9ae")
GRAY = colors.HexColor("#59675f")
PAGE_WIDTH, PAGE_HEIGHT = A4
WIDTH = PAGE_WIDTH - 100
styles = {
    "body": ParagraphStyle("body", fontName="Body", fontSize=9.2, leading=14, textColor=GRAY, spaceAfter=10),
    "h2": ParagraphStyle("h2", fontName="BodyBold", fontSize=22, leading=28, textColor=GREEN, spaceAfter=19),
    "h3": ParagraphStyle("h3", fontName="BodyBold", fontSize=12, leading=18, textColor=GREEN, spaceBefore=11, spaceAfter=9),
    "caption": ParagraphStyle("caption", fontName="Body", fontSize=7.5, leading=11, textColor=GRAY, spaceBefore=6, spaceAfter=17),
    "cell": ParagraphStyle("cell", fontName="Body", fontSize=8, leading=12, textColor=GRAY),
    "cell_head": ParagraphStyle("cell_head", fontName="BodyBold", fontSize=8, leading=12, textColor=GREEN),
    "code": ParagraphStyle("code", fontName="Courier", fontSize=7.4, leading=11, textColor=GREEN, backColor=colors.HexColor("#f0f4e9"), borderPadding=11, spaceBefore=7, spaceAfter=17),
    "cover_brand": ParagraphStyle("cover_brand", fontName="BodyBold", fontSize=52, leading=62, textColor=LIGHT, spaceAfter=35),
    "cover_title": ParagraphStyle("cover_title", fontName="BodyBold", fontSize=29, leading=38, textColor=colors.white, spaceAfter=23),
    "cover_text": ParagraphStyle("cover_text", fontName="Body", fontSize=11, leading=19, textColor=colors.HexColor("#dce7d7"), spaceAfter=18),
}

def inline(value):
    value = escape(value)
    value = re.sub(r"\[([^\]]+)\]\((https?://[^)]+)\)", r'<a href="\2" color="#315c43">\1</a>', value)
    value = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", value)
    value = re.sub(r"`([^`]+)`", r'<font name="Courier">\1</font>', value)
    return value

def footer(canvas, doc):
    canvas.saveState()
    if doc.page == 1:
        canvas.setFillColor(GREEN)
        canvas.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT, fill=1, stroke=0)
        canvas.setFillColor(LIGHT)
        canvas.rect(0, 0, 12, PAGE_HEIGHT, fill=1, stroke=0)
        canvas.setFillColor(colors.HexColor("#b9ceb2"))
        canvas.setFont("Body", 8)
        canvas.drawString(50, 40, "PLATAFORMA EaD  /  ENTREGA FINAL  /  2026")
    else:
        canvas.setStrokeColor(colors.HexColor("#dde5d6"))
        canvas.line(50, 43, PAGE_WIDTH - 50, 43)
        canvas.setFont("Body", 7.5)
        canvas.setFillColor(GRAY)
        canvas.drawString(50, 28, "VEREDA  |  Relatório operacional  |  13.11.2026")
        canvas.drawRightString(PAGE_WIDTH - 50, 28, str(doc.page))
    canvas.restoreState()

story = [Spacer(1, 40), Paragraph("vereda.", styles["cover_brand"]),
    Paragraph("Relatório operacional<br/>da plataforma EaD", styles["cover_title"]),
    Paragraph("Conhecimento para ir além.", styles["cover_text"]), Spacer(1, 50),
    Paragraph("Arthur Roberto Weege Pontes<br/>Lucas Alves<br/>Felipe Moreira Silva", styles["cover_text"]),
    Spacer(1, 32), Paragraph("Plataforma EaD: Entrega final<br/>Prazo de entrega: 2 de dezembro de 2026, às 23h59", styles["cover_text"]),
    Paragraph('<a href="https://github.com/useazyx/vereda-ead" color="#d5e9ae">github.com/useazyx/vereda-ead</a>', styles["cover_text"]),
    Paragraph("Versão 1.0.0<br/>13 de novembro de 2026", styles["cover_text"])]

lines = (ROOT / "relatorio-operacional.md").read_text(encoding="utf-8").splitlines()
i = next(n for n, line in enumerate(lines) if line.startswith("## "))
while i < len(lines):
    line = lines[i]
    if not line.strip():
        i += 1
        continue
    if line.startswith("## "):
        story.extend([PageBreak(), Paragraph(inline(line[3:]), styles["h2"])])
    elif line.startswith("### "):
        story.append(Paragraph(inline(line[4:]), styles["h3"]))
    elif line.startswith("```"):
        code = []
        i += 1
        while i < len(lines) and not lines[i].startswith("```"):
            code.append(lines[i])
            i += 1
        story.append(Preformatted("\n".join(code), styles["code"]))
    elif line.startswith("|"):
        rows = []
        while i < len(lines) and lines[i].startswith("|"):
            cells = [cell.strip() for cell in lines[i].strip("|").split("|")]
            if not all(re.fullmatch(r"[-: ]+", cell) for cell in cells):
                style = styles["cell_head"] if not rows else styles["cell"]
                rows.append([Paragraph(inline(cell), style) for cell in cells])
            i += 1
        ratios = [0.33, 0.67] if len(rows[0]) == 2 else [0.48, 0.32, 0.20]
        table = Table(rows, colWidths=[WIDTH * ratio for ratio in ratios], repeatRows=1, hAlign="LEFT")
        table.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#eaf1e1")), ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f8faf5")]), ("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 9), ("RIGHTPADDING", (0, 0), (-1, -1), 9), ("TOPPADDING", (0, 0), (-1, -1), 8), ("BOTTOMPADDING", (0, 0), (-1, -1), 8), ("LINEBELOW", (0, 0), (-1, 0), 0.5, colors.HexColor("#cfddc2"))]))
        story.extend([table, Spacer(1, 14)])
        continue
    elif line.startswith("!["):
        match = re.match(r"!\[([^\]]*)\]\(([^)]+)\)", line)
        if match:
            path = ROOT / match.group(2)
            source = PillowImage.open(path)
            if path.name == "catalogo.png":
                source = source.crop((228, 88, source.width, min(source.height, 1088)))
            elif path.name == "certificado.png":
                source = source.crop((250, 175, source.width - 20, min(source.height, 990)))
            width, height = source.size
            buffer = BytesIO()
            source.save(buffer, format="PNG")
            buffer.seek(0)
            scale = min(WIDTH / width, 280 / height)
            picture = Image(buffer, width=width * scale, height=height * scale)
            picture.hAlign = "CENTER"
            story.extend([picture, Paragraph(match.group(1) + ". Captura da aplicação em execução.", styles["caption"])])
    elif line.startswith("- ") or re.match(r"\d+\. ", line):
        story.append(Paragraph(inline(line), styles["body"]))
    else:
        paragraph = [line]
        while i + 1 < len(lines) and lines[i + 1].strip() and not lines[i + 1].startswith(("#", "|", "```", "![", "- ")):
            i += 1
            paragraph.append(lines[i])
        story.append(Paragraph(inline(" ".join(paragraph)), styles["body"]))
    i += 1

pdf = SimpleDocTemplate(str(ROOT / "relatorio-operacional.pdf"), pagesize=A4, rightMargin=50, leftMargin=50, topMargin=48, bottomMargin=60,
    title="Vereda - Relatório operacional", author="Arthur Roberto Weege Pontes, Lucas Alves e Felipe Moreira Silva", subject="Plataforma EaD: Entrega final")
pdf.build(story, onFirstPage=footer, onLaterPages=footer)
print("Relatório gerado em docs/relatorio-operacional.pdf")
