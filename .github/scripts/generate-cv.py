
from pathlib import Path
from copy import deepcopy
import json
import re
import subprocess

from bs4 import BeautifulSoup
from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.text.paragraph import Paragraph
from docx.shared import Pt


ROOT = Path(__file__).resolve().parents[2]

TEMPLATE = ROOT / "Mohammad_Bilal_Shaikh.docx"
HTML_FILE = ROOT / "index.html"
CERTIFICATES_FILE = ROOT / "assets" / "assets" / "certificates.json"

OUTPUT_DOCX = ROOT / "Mohammad_Bilal_Shaikh_Generated.docx"
OUTPUT_PDF = ROOT / "portfolio.pdf"

SELECTED_PROJECTS = [
    {"label": "QuantumInsight", "aliases": ["quantuminsight"]},
    {
        "label": "ResQRoute AI",
        "aliases": [
            "resqroute ai",
            "smart emergency ambulance routing",
            "emergency ambulance routing",
        ],
    },
    {"label": "KANOON AI", "aliases": ["kanoon ai"]},
    {
        "label": "Personal Finance Tracker",
        "aliases": ["personal finance tracker", "finance tracker"],
    },
    {
        "label": "Classroom Automation System",
        "aliases": [
            "classroom automation system",
            "smart classroom automation system",
            "smart classroom automation",
            "classroom automation",
        ],
    },
]

CERTIFICATION_PRIORITY_KEYWORDS = [
    "artificial intelligence",
    "machine learning",
    "deep learning",
    "python",
    "data science",
    "data analytics",
    "cloud",
    "software development",
    "programming",
    "web development",
    "sql",
    "cybersecurity",
    "quantum",
]

MAX_CERTIFICATIONS = 7

SCHOOL_EDUCATION_PATTERN = re.compile(
    r"\b(?:HSC|SSC|10th|12th|"
    r"higher\s+secondary|senior\s+secondary|"
    r"secondary\s+school|secondary\s+certificate|"
    r"higher\s+school\s+certificate|matriculation)\b",
    re.IGNORECASE,
)


def clean(element):
    return " ".join(element.stripped_strings) if element else ""


def unique(items):
    result = []
    seen = set()

    for item in items:
        item = str(item).strip()
        if item and item not in seen:
            seen.add(item)
            result.append(item)

    return result


def normalize(value):
    return re.sub(r"[^a-z0-9]+", "", str(value).lower())


def contains_code_alpha(value):
    return "codealpha" in normalize(value)


def is_school_level_education(item):
    searchable_text = " ".join([
        item.get("degree", ""),
        item.get("institution", ""),
    ])
    return bool(SCHOOL_EDUCATION_PATTERN.search(searchable_text))


def extract_certifications():
    if not CERTIFICATES_FILE.exists():
        raise FileNotFoundError(
            f"Certificates JSON missing: {CERTIFICATES_FILE}"
        )

    with CERTIFICATES_FILE.open("r", encoding="utf-8") as file:
        certificates = json.load(file)

    if not isinstance(certificates, list):
        raise ValueError("certificates.json must contain a JSON array.")

    result = []

    for certificate in certificates:
        if not isinstance(certificate, dict):
            continue

        title = str(certificate.get("title", "")).strip()
        issuer = str(certificate.get("issuer", "")).strip()

        if title and issuer:
            result.append(f"{title} — {issuer}")
        elif title:
            result.append(title)

    return unique(result)


def select_certifications(certifications):
    def score(item):
        value = item.lower()
        return sum(
            1 for keyword in CERTIFICATION_PRIORITY_KEYWORDS
            if keyword in value
        )

    ranked = sorted(
        enumerate(certifications),
        key=lambda pair: (-score(pair[1]), pair[0]),
    )

    return [item for _, item in ranked[:MAX_CERTIFICATIONS]]


def project_matches(project, aliases):
    project_name = normalize(project.get("name", ""))

    if not project_name:
        return False

    return any(
        normalize(alias) in project_name
        or project_name in normalize(alias)
        for alias in aliases
    )


def select_projects(projects):
    selected = []
    missing = []

    for wanted in SELECTED_PROJECTS:
        match = next(
            (
                project for project in projects
                if project_matches(project, wanted["aliases"])
            ),
            None,
        )

        if match:
            selected.append(match)
        else:
            missing.append(wanted["label"])

    if missing:
        raise ValueError(
            "The following selected projects were not found as project "
            "cards in index.html: "
            + ", ".join(missing)
        )

    return selected


def extract_portfolio():
    if not HTML_FILE.exists():
        raise FileNotFoundError(f"Portfolio HTML missing: {HTML_FILE}")

    soup = BeautifulSoup(
        HTML_FILE.read_text(encoding="utf-8"),
        "html.parser",
    )

    # NAME
    name_element = soup.select_one(".hero-intro strong")

    if not name_element:
        name_element = soup.select_one(".brand")

    name = clean(name_element).rstrip(".")

    if not name:
        raise ValueError("Could not extract your name from index.html.")

    # CONTACT
    contact = soup.select_one(".contact-links")
    email = soup.select_one('a[href^="mailto:"]')
    phone = contact.select_one('a[href^="tel:"]') if contact else None

    if not phone and contact:
        for item in contact.select("div"):
            if item.find(string=re.compile("Phone", re.I)):
                phone = item.find("strong")
                break

    linkedin = soup.select_one('a[href*="linkedin.com/in/"]')
    github = soup.select_one('a[href*="github.com/"]')

    email_value = (
        email.get("href", "").replace("mailto:", "").strip()
        if email else ""
    )

    def clean_url(element):
        if not element:
            return ""

        return (
            element.get("href", "")
            .replace("https://", "")
            .replace("http://", "")
            .replace("www.", "")
            .strip()
        )

    contact_line = " | ".join(filter(None, [
        clean(phone),
        email_value,
        clean_url(linkedin),
        clean_url(github),
        "Pune, Maharashtra, India",
    ]))

    # EDUCATION — exclude HSC and SSC.
    education = []

    for card in soup.select(".education-card"):
        item = {
            "date": clean(card.select_one(".edu-year")),
            "degree": clean(card.select_one("h3")),
            "institution": clean(card.select_one("p")),
            "details": unique(
                [clean(x) for x in card.select(".sgpa-row span")]
                or [clean(x) for x in card.select("strong")]
            ),
        }

        if not is_school_level_education(item):
            education.append(item)

    # EXPERIENCE — exclude the entire Code Alpha entry.
    experience = []

    for card in soup.select(".timeline-item"):
        # Inspect ALL text inside the experience card.
        complete_entry_text = clean(card)

        if contains_code_alpha(complete_entry_text):
            print("Excluded Code Alpha experience entry.")
            continue

        experience_item = {
            "date": clean(card.select_one(".timeline-meta")),
            "role": clean(card.select_one("h3")),
            "company": clean(card.select_one(".company")),
            "bullets": unique([
                clean(x) for x in card.select("li")
            ]),
        }

        # Additional check on extracted fields.
        extracted_text = " ".join([
            experience_item["date"],
            experience_item["role"],
            experience_item["company"],
            *experience_item["bullets"],
        ])

        if contains_code_alpha(extracted_text):
            print("Excluded Code Alpha experience entry.")
            continue

        experience.append(experience_item)

    # PROJECTS
    all_projects = []

    for card in soup.select(
        "#project-selector-grid .project-selector[data-title]"
    ):
        title = card.get("data-title", "").strip()
        description = card.get("data-description", "").strip()
        project_type = card.get("data-type", "").strip()
        technologies = card.get("data-tech", "")

        tags = unique(
            item.strip()
            for item in technologies.split("|")
            if item.strip()
        )

        if title:
            all_projects.append({
                "name": title,
                "type": project_type,
                "description": description,
                "tags": tags,
            })

    # Backward compatibility with older project cards.
    for card in soup.select(".project-card"):
        description_element = card.select_one(
            ":scope > p:not(.project-type):not(.project-note)"
        )

        project = {
            "name": clean(card.select_one("h3")),
            "type": clean(card.select_one(".project-type")),
            "description": clean(description_element),
            "tags": unique([
                clean(x) for x in card.select(".tags span")
            ]),
        }

        if project["name"] and not any(
            normalize(existing["name"]) == normalize(project["name"])
            for existing in all_projects
        ):
            all_projects.append(project)

    if not all_projects:
        raise ValueError("No project cards were found in index.html.")

    projects = select_projects(all_projects)

    # CERTIFICATIONS
    all_certifications = extract_certifications()
    certifications = select_certifications(all_certifications)

    # TECHNICAL SKILLS
    skills = {}

    for panel in soup.select(".skill-panel"):
        heading = clean(panel.select_one("h3"))

        values = unique([
            clean(item)
            for item in panel.select(".skill-tech strong")
        ])

        if heading and values:
            skills[heading] = values

    # LANGUAGES
    languages = clean(soup.select_one(".language-card h2"))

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


def paragraph_text(paragraph, value):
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
    element = deepcopy(prototype._p)

    body = document._body._body
    section_properties = body.find(qn("w:sectPr"))

    if section_properties is not None:
        body.insert(body.index(section_properties), element)
    else:
        body.append(element)

    paragraph = Paragraph(element, document._body)
    paragraph_text(paragraph, value)

    return paragraph


def apply_document_font(document):
    def apply_to_paragraph(paragraph):
        for run in paragraph.runs:
            run.font.name = "Times New Roman"
            run.font.size = Pt(10)

            rpr = run._element.get_or_add_rPr()
            rfonts = rpr.rFonts

            if rfonts is None:
                rfonts = OxmlElement("w:rFonts")
                rpr.insert(0, rfonts)

            for font_attr in ("ascii", "hAnsi", "eastAsia", "cs"):
                rfonts.set(
                    qn(f"w:{font_attr}"),
                    "Times New Roman",
                )

    for paragraph in document.paragraphs:
        apply_to_paragraph(paragraph)

    for table in document.tables:
        for row in table.rows:
            for cell in row.cells:
                for paragraph in cell.paragraphs:
                    apply_to_paragraph(paragraph)


def remove_code_alpha_from_document(document):
    # Final safeguard: remove any remaining paragraph containing Code Alpha.
    for paragraph in list(document.paragraphs):
        if contains_code_alpha(paragraph.text):
            paragraph._element.getparent().remove(paragraph._element)

    for table in document.tables:
        for row in table.rows:
            for cell in row.cells:
                for paragraph in list(cell.paragraphs):
                    if contains_code_alpha(paragraph.text):
                        paragraph._element.getparent().remove(
                            paragraph._element
                        )


def generate():
    if not TEMPLATE.exists():
        raise FileNotFoundError(
            f"CV template missing: {TEMPLATE}"
        )

    data = extract_portfolio()

    document = Document(TEMPLATE)
    original = list(document.paragraphs)

    def find(text):
        for paragraph in original:
            if paragraph.text.strip() == text:
                return paragraph

        raise ValueError(f"Template paragraph not found: {text}")

    # ORIGINAL TEMPLATE FORMATTING PROTOTYPES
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

    experience_company = find("Codec Technologies IndiaRemote")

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

    # HEADER
    name_paragraph = original[0]
    contact_paragraph = original[1]

    paragraph_text(name_paragraph, data["name"])
    paragraph_text(contact_paragraph, data["contact"])

    # REMOVE OLD BODY CONTENT.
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

    # EDUCATION
    make_paragraph(document, heading, "EDUCATION")

    for item in data["education"]:
        make_paragraph(
            document,
            education_title,
            f'{item["institution"]}    {item["date"]}',
        )

        details = ", ".join(item["details"])

        make_paragraph(
            document,
            education_detail,
            f'{item["degree"]}    {details}'
            if details else item["degree"],
        )

    # EXPERIENCE
    make_paragraph(document, experience_heading, "EXPERIENCE")

    for item in data["experience"]:
        make_paragraph(
            document,
            experience_title,
            f'{item["role"]}    {item["date"]}',
        )

        make_paragraph(
            document,
            experience_company,
            item["company"],
        )

        for text in item["bullets"]:
            make_paragraph(document, bullet, text)

    # PROJECTS
    make_paragraph(document, projects_heading, "PROJECTS")

    for item in data["projects"]:
        if item["name"]:
            title_paragraph = make_paragraph(
                document,
                project_title,
                item["name"],
            )
            title_paragraph.paragraph_format.keep_with_next = True

        if item["type"]:
            type_paragraph = make_paragraph(
                document,
                project_type,
                item["type"],
            )
            type_paragraph.paragraph_format.keep_with_next = True

        if item["description"]:
            description_paragraph = make_paragraph(
                document,
                project_bullet,
                item["description"],
            )
            description_paragraph.paragraph_format.keep_together = True

        if item["tags"]:
            tags_paragraph = make_paragraph(
                document,
                project_type,
                "Technologies: " + ", ".join(item["tags"]),
            )
            tags_paragraph.paragraph_format.keep_together = True

    # CERTIFICATIONS
    make_paragraph(
        document,
        certifications_heading,
        "CERTIFICATIONS",
    )

    for item in data["certifications"]:
        make_paragraph(
            document,
            certification_bullet,
            item,
        )

    # TECHNICAL SKILLS
    make_paragraph(
        document,
        skills_heading,
        "TECHNICAL SKILLS",
    )

    for label, values in data["skills"].items():
        make_paragraph(
            document,
            skill_line,
            f'{label}: {", ".join(values)}',
        )

    # LANGUAGES
    if data["languages"]:
        make_paragraph(
            document,
            skill_line,
            f'Spoken Languages: {data["languages"]}',
        )

    # FINAL CODE ALPHA REMOVAL CHECK
    remove_code_alpha_from_document(document)

    # FONT
    apply_document_font(document)
    document.save(OUTPUT_DOCX)

    # PDF CONVERSION
    converted = ROOT / f"{OUTPUT_DOCX.stem}.pdf"

    if converted.exists():
        converted.unlink()

    subprocess.run([
        "libreoffice",
        "--headless",
        "--convert-to",
        "pdf",
        "--outdir",
        str(ROOT),
        str(OUTPUT_DOCX),
    ], check=True)

    if not converted.exists():
        raise RuntimeError(
            "LibreOffice did not generate the CV PDF."
        )

    converted.replace(OUTPUT_PDF)

    # VERIFY GENERATED DOCX CONTENT
    verification = Document(OUTPUT_DOCX)

    generated_text = "\n".join(
        paragraph.text for paragraph in verification.paragraphs
    )

    if contains_code_alpha(generated_text):
        raise RuntimeError(
            "Code Alpha was still detected in the generated CV."
        )

    print("CV GENERATED SUCCESSFULLY")
    print("Code Alpha excluded from CV.")
    print("HSC and SSC entries excluded.")
    print(f"Education records: {len(data['education'])}")
    print(f"Experience records: {len(data['experience'])}")

    print("Selected projects:")
    for item in data["projects"]:
        print(f"  - {item['name']}")

    print("Selected certifications:")
    for item in data["certifications"]:
        print(f"  - {item}")

    print(f"Technical skill categories: {len(data['skills'])}")
    print(f"Languages: {data['languages']}")
    print(f"PDF: {OUTPUT_PDF}")


if __name__ == "__main__":
    generate()
