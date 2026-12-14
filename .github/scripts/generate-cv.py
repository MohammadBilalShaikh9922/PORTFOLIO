
from pathlib import Path
from copy import deepcopy
import json
import subprocess

from bs4 import BeautifulSoup
from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Pt
from docx.text.paragraph import Paragraph


ROOT = Path(__file__).resolve().parent

TEMPLATE = ROOT / "Mohammad_Bilal_Shaikh.docx"
HTML_FILE = ROOT / "index.html"
CERTIFICATES_FILE = ROOT / "assets" / "assets" / "certificates.json"

OUTPUT_DOCX = ROOT / "Mohammad_Bilal_Shaikh_Generated.docx"
OUTPUT_PDF = ROOT / "portfolio.pdf"


# =========================================================
# 1. GENERAL HELPERS
# =========================================================

def clean(element):
    return " ".join(element.stripped_strings) if element else ""


def unique(values):
    """Remove empty and duplicate values while preserving order."""
    result = []
    seen = set()

    for value in values:
        value = str(value).strip()

        if value and value not in seen:
            result.append(value)
            seen.add(value)

    return result


# =========================================================
# 2. EXTRACT PORTFOLIO WEBSITE DATA
# =========================================================

def extract_portfolio():

    if not HTML_FILE.exists():
        raise FileNotFoundError(
            f"Portfolio HTML missing: {HTML_FILE}"
        )

    soup = BeautifulSoup(
        HTML_FILE.read_text(encoding="utf-8"),
        "html.parser"
    )

    # -----------------------------------------------------
    # CONTACT INFORMATION
    # -----------------------------------------------------

    contact = soup.select_one(".contact-links")

    email = soup.select_one('a[href^="mailto:"]')
    phone = contact.select_one('a[href^="tel:"]') if contact else None

    if not phone and contact:
        for item in contact.select("div"):
            label = item.select_one("span")

            if label and "phone" in clean(label).lower():
                phone = item.select_one("strong")
                break

    linkedin = soup.select_one('a[href*="linkedin.com/in/"]')
    github = soup.select_one('a[href*="github.com/"]')

    name = clean(soup.select_one(".hero h1"))

    if not name:
        name = clean(soup.select_one("h1"))

    name = name.replace("  ", " ")

    email_address = (
        email.get("href", "").replace("mailto:", "")
        if email else ""
    )

    linkedin_url = (
        linkedin.get("href", "").replace("https://", "").replace("www.", "")
        if linkedin else ""
    )

    github_url = (
        github.get("href", "").replace("https://", "").replace("www.", "")
        if github else ""
    )

    contact_line = " | ".join(filter(None, [
        clean(phone),
        email_address,
        linkedin_url,
        github_url,
        "Pune, Maharashtra, India",
    ]))

    # -----------------------------------------------------
    # EDUCATION
    # -----------------------------------------------------

    education = []

    for card in soup.select(".education-card"):

        details = [
            clean(item)
            for item in card.select(".sgpa-row span")
        ]

        if not details:
            details = [
                clean(item)
                for item in card.select("strong")
            ]

        education.append({
            "date": clean(card.select_one(".edu-year")),
            "degree": clean(card.select_one("h3")),
            "institution": clean(card.select_one("p")),
            "details": unique(details),
        })

    # -----------------------------------------------------
    # EXPERIENCE
    # -----------------------------------------------------

    experience = []

    for item in soup.select(".timeline-item"):

        experience.append({
            "date": clean(item.select_one(".timeline-meta")),
            "role": clean(item.select_one("h3")),
            "company": clean(item.select_one(".company")),
            "bullets": unique([
                clean(bullet)
                for bullet in item.select("li")
            ]),
        })

    # -----------------------------------------------------
    # PROJECTS
    # -----------------------------------------------------

    projects = []

    for card in soup.select(".project-card"):

        description = card.select_one(
            ":scope > p:not(.project-type):not(.project-note)"
        )

        projects.append({
            "name": clean(card.select_one("h3")),
            "type": clean(card.select_one(".project-type")),
            "description": clean(description),
            "tags": unique([
                clean(tag)
                for tag in card.select(".tags span")
            ]),
        })

    # -----------------------------------------------------
    # TECHNICAL SKILLS
    #
    # Current website structure:
    # .skill-panel
    #   h3
    #   .skill-tech
    #       strong
    # -----------------------------------------------------

    skills = {}

    for panel in soup.select(".skill-panel"):

        heading = clean(panel.select_one("h3"))

        technologies = unique([
            clean(item)
            for item in panel.select(".skill-tech strong")
        ])

        if heading and technologies:
            skills[heading] = technologies

    # -----------------------------------------------------
    # CERTIFICATIONS
    #
    # Read JSON directly because BeautifulSoup cannot
    # execute the website's JavaScript certificate loader.
    # -----------------------------------------------------

    if not CERTIFICATES_FILE.exists():
        raise FileNotFoundError(
            f"Certificate data missing: {CERTIFICATES_FILE}"
        )

    certificates_data = json.loads(
        CERTIFICATES_FILE.read_text(encoding="utf-8")
    )

    if not isinstance(certificates_data, list):
        raise ValueError(
            "certificates.json must contain a JSON list."
        )

    certifications = []

    for certificate in certificates_data:

        title = str(certificate.get("title", "")).strip()
        issuer = str(certificate.get("issuer", "")).strip()

        if not title:
            continue

        certification_text = (
            f"{title} — {issuer}"
            if issuer else title
        )

        certifications.append(certification_text)

    # -----------------------------------------------------
    # SPOKEN LANGUAGES
    # -----------------------------------------------------

    languages = clean(
        soup.select_one(".language-card h2")
    )

    return {
        "name": name,
        "contact": contact_line,
        "education": education,
        "experience": experience,
        "projects": projects,
        "certifications": certifications,
        "skills": skills,
        "languages": languages,
    }


# =========================================================
# 3. WORD DOCUMENT FORMATTING HELPERS
# =========================================================

def paragraph_text(paragraph, value):
    """Replace paragraph text while retaining formatting."""

    first_run = paragraph.runs[0] if paragraph.runs else None

    run_properties = (
        deepcopy(first_run._r.rPr)
        if first_run is not None and first_run._r.rPr is not None
        else None
    )

    paragraph.clear()

    run = paragraph.add_run(value)

    if run_properties is not None:
        run._r.insert(0, run_properties)


def make_paragraph(document, prototype, value):
    """Create a paragraph using the template's original formatting."""

    element = deepcopy(prototype._p)

    body = document._body._body

    # Keep the section properties element at the end of the document.
    section_properties = body.find(qn("w:sectPr"))

    if section_properties is not None:
        body.insert(
            body.index(section_properties),
            element
        )
    else:
        body.append(element)

    paragraph = Paragraph(element, document._body)

    paragraph_text(paragraph, value)

    return paragraph


def apply_font(document):

    def format_paragraph(paragraph):

        for run in paragraph.runs:

            run.font.name = "Times New Roman"
            run.font.size = Pt(10)

            rpr = run._element.get_or_add_rPr()
            rfonts = rpr.rFonts

            if rfonts is None:
                rfonts = OxmlElement("w:rFonts")
                rpr.insert(0, rfonts)

            for font_attr in (
                "ascii",
                "hAnsi",
                "eastAsia",
                "cs",
            ):
                rfonts.set(
                    qn(f"w:{font_attr}"),
                    "Times New Roman"
                )

    for paragraph in document.paragraphs:
        format_paragraph(paragraph)

    for table in document.tables:
        for row in table.rows:
            for cell in row.cells:
                for paragraph in cell.paragraphs:
                    format_paragraph(paragraph)


# =========================================================
# 4. GENERATE CV
# =========================================================

def generate():

    if not TEMPLATE.exists():
        raise FileNotFoundError(
            f"CV template missing: {TEMPLATE}"
        )

    data = extract_portfolio()

    if not data["name"]:
        raise ValueError("Could not extract the portfolio name.")

    document = Document(TEMPLATE)

    original = list(document.paragraphs)

    def find(text):

        for paragraph in original:
            if paragraph.text.strip() == text:
                return paragraph

        raise ValueError(
            f"Template paragraph not found: {text}"
        )

    # -----------------------------------------------------
    # ORIGINAL TEMPLATE FORMATTING PROTOTYPES
    # -----------------------------------------------------

    heading = find("EDUCATION")

    education_title = find(
        "Marathwada Mitramandal Institute of TechnologyAug. 2023 – May 2027"
    )

    education_detail = find(
        "Bachelor of Engineering in Computer EngineeringPune, India"
    )

    experience_heading = find("EXPERIENCE")

    experience_title = find(
        "Artificial Intelligence InternFeb. 2026 – Mar. 2026"
    )

    experience_company = find(
        "Codec Technologies IndiaRemote"
    )

    bullet = find(
        "Worked on Natural Language Processing (NLP) tasks as part of the internship project"
    )

    certifications_heading = find("CERTIFICATIONS")

    certification_bullet = find("Introduction to AI")

    projects_heading = find("PROJECTS")

    project_title = find("Smart Classroom Automation System")

    project_type = find("IoT-based Project")

    project_bullet = find(
        "Built an IoT-based system that detects motion in a classroom and automatically turns lights/appliances on or off accordingly"
    )

    skills_heading = find("TECHNICAL SKILLS")

    skill_line = find(
        "Languages: Python, C++, SQL, HTML & CSS"
    )

    # -----------------------------------------------------
    # PRESERVE NAME AND CONTACT HEADER
    # -----------------------------------------------------

    name_paragraph = original[0]
    contact_paragraph = original[1]

    paragraph_text(name_paragraph, data["name"])
    paragraph_text(contact_paragraph, data["contact"])

    # -----------------------------------------------------
    # REMOVE OLD BODY CONTENT
    # -----------------------------------------------------

    body = document._body._body

    for child in list(body):

        if child.tag == qn("w:p"):

            if (
                child is name_paragraph._p
                or child is contact_paragraph._p
            ):
                continue

            body.remove(child)

        elif child.tag != qn("w:sectPr"):
            body.remove(child)

    # =====================================================
    # EDUCATION
    # =====================================================

    make_paragraph(document, heading, "EDUCATION")

    for item in data["education"]:

        make_paragraph(
            document,
            education_title,
            f'{item["institution"]}    {item["date"]}'
        )

        detail_text = item["degree"]

        if item["details"]:
            detail_text += "    " + ", ".join(item["details"])

        make_paragraph(
            document,
            education_detail,
            detail_text
        )

    # =====================================================
    # EXPERIENCE
    # =====================================================

    make_paragraph(
        document,
        experience_heading,
        "EXPERIENCE"
    )

    for item in data["experience"]:

        make_paragraph(
            document,
            experience_title,
            f'{item["role"]}    {item["date"]}'
        )

        make_paragraph(
            document,
            experience_company,
            item["company"]
        )

        for text in item["bullets"]:

            make_paragraph(
                document,
                bullet,
                text
            )

    # =====================================================
    # CERTIFICATIONS
    # =====================================================

    make_paragraph(
        document,
        certifications_heading,
        "CERTIFICATIONS"
    )

    for item in data["certifications"]:

        make_paragraph(
            document,
            certification_bullet,
            item
        )

    # =====================================================
    # PROJECTS
    # =====================================================

    make_paragraph(
        document,
        projects_heading,
        "PROJECTS"
    )

    for item in data["projects"]:

        make_paragraph(
            document,
            project_title,
            item["name"]
        )

        if item["type"]:

            make_paragraph(
                document,
                project_type,
                item["type"]
            )

        if item["description"]:

            make_paragraph(
                document,
                project_bullet,
                item["description"]
            )

        if item["tags"]:

            make_paragraph(
                document,
                project_type,
                "Technologies: " + ", ".join(item["tags"])
            )

    # =====================================================
    # TECHNICAL SKILLS
    # =====================================================

    make_paragraph(
        document,
        skills_heading,
        "TECHNICAL SKILLS"
    )

    for label, values in data["skills"].items():

        make_paragraph(
            document,
            skill_line,
            f'{label}: {", ".join(values)}'
        )

    # =====================================================
    # SPOKEN LANGUAGES
    # =====================================================

    if data["languages"]:

        make_paragraph(
            document,
            skill_line,
            f'Spoken Languages: {data["languages"]}'
        )

    # -----------------------------------------------------
    # APPLY CONSISTENT FONT
    # -----------------------------------------------------

    apply_font(document)

    # -----------------------------------------------------
    # SAVE WORD DOCUMENT
    # -----------------------------------------------------

    document.save(OUTPUT_DOCX)

    # -----------------------------------------------------
    # CONVERT WORD DOCUMENT TO PDF
    # -----------------------------------------------------

    converted = ROOT / f"{OUTPUT_DOCX.stem}.pdf"

    if converted.exists():
        converted.unlink()

    subprocess.run(
        [
            "libreoffice",
            "--headless",
            "--convert-to",
            "pdf",
            "--outdir",
            str(ROOT),
            str(OUTPUT_DOCX),
        ],
        check=True
    )

    if not converted.exists():
        raise RuntimeError(
            "LibreOffice did not generate the CV PDF."
        )

    converted.replace(OUTPUT_PDF)

    # -----------------------------------------------------
    # GENERATION SUMMARY
    # -----------------------------------------------------

    print("\nCV GENERATED SUCCESSFULLY")
    print("--------------------------------")

    print(f"Name: {data['name']}")
    print(f"Education records: {len(data['education'])}")
    print(f"Experience records: {len(data['experience'])}")
    print(f"Projects: {len(data['projects'])}")
    print(f"Certifications: {len(data['certifications'])}")
    print(f"Skill categories: {len(data['skills'])}")

    for category, values in data["skills"].items():
        print(f"  {category}: {len(values)} technologies")

    print(f"Languages: {data['languages']}")

    print("--------------------------------")
    print(f"PDF generated: {OUTPUT_PDF}")


if __name__ == "__main__":
    generate()
