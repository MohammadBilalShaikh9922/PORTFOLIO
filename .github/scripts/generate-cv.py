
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


ROLE_PROFILES = {
 "ai-ml-engineer":{"label":"AI / Machine Learning Engineer","filename":"cv-ai-ml-engineer.pdf",
 "projects":[{"label":"QuantumInsight","aliases":["quantuminsight"]},{"label":"Spam Email Classifier","aliases":["spam email classifier"]},{"label":"Movie Recommendation System","aliases":["movie recommendation system"]},{"label":"Student Performance Prediction","aliases":["student performance prediction"]},{"label":"FraudGuard","aliases":["fraudguard"]},{"label":"Salary Prediction App","aliases":["salary prediction app"]}],
 "skills":["programming","artificial intelligence","backend","tools"],
 "skill_keywords":["python","machine learning","natural language processing","scikit-learn","pandas","numpy","qiskit","sql","jupyter notebook","streamlit","fastapi"],
 "certifications":["artificial intelligence","agentic ai","large language models","prompting","python","machine learning","quantum"]},
 "data-analyst":{"label":"Data Analyst","filename":"cv-data-analyst.pdf",
 "projects":[{"label":"FraudGuard","aliases":["fraudguard"]},{"label":"CustomerIQ","aliases":["customeriq"]},{"label":"AppMarket Intelligence","aliases":["appmarket intelligence"]},{"label":"Student Performance Prediction","aliases":["student performance prediction"]},{"label":"Personal Finance Tracker","aliases":["personal finance tracker"]}],
 "skills":["programming","artificial intelligence","backend","tools"],
 "skill_keywords":["python","data analysis","pandas","numpy","sql","jupyter notebook","streamlit","github","statistics"],
 "certifications":["sql","mysql","data analytics","data analysis","statistics","python","excel"]},
 "data-scientist":{"label":"Data Scientist","filename":"cv-data-scientist.pdf",
 "projects":[{"label":"FraudGuard","aliases":["fraudguard"]},{"label":"Student Performance Prediction","aliases":["student performance prediction"]},{"label":"CustomerIQ","aliases":["customeriq"]},{"label":"Spam Email Classifier","aliases":["spam email classifier"]},{"label":"Movie Recommendation System","aliases":["movie recommendation system"]},{"label":"Salary Prediction App","aliases":["salary prediction app"]}],
 "skills":["programming","artificial intelligence","backend","tools"],
 "skill_keywords":["python","machine learning","natural language processing","data analysis","scikit-learn","pandas","numpy","sql","jupyter notebook","streamlit"],
 "certifications":["artificial intelligence","large language models","sql","mysql","python","statistics","data science","machine learning"]},
 "software-developer":{"label":"Software Developer","filename":"cv-software-developer.pdf",
 "projects":[{"label":"ResQRoute AI","aliases":["resqroute ai"]},{"label":"KANOON AI","aliases":["kanoon ai"]},{"label":"Personal Finance Tracker","aliases":["personal finance tracker"]},{"label":"Smart Classroom Automation","aliases":["smart classroom automation"]},{"label":"QuantumInsight","aliases":["quantuminsight"]}],
 "skills":["programming","backend","tools","professional"],
 "skill_keywords":["python","c++","javascript","typescript","react","next.js","fastapi","postgresql","supabase","sql","rest apis","github","git","cloudflare","vercel","neon"],
 "certifications":["open source","github","mysql","sql","web development","aws cloud","python","software development"]},
 "frontend-developer":{"label":"Frontend Developer","filename":"cv-frontend-developer.pdf",
 "projects":[{"label":"ResQRoute AI","aliases":["resqroute ai"]},{"label":"KANOON AI","aliases":["kanoon ai"]},{"label":"Personal Finance Tracker","aliases":["personal finance tracker"]},{"label":"AppMarket Intelligence","aliases":["appmarket intelligence"]}],
 "skills":["programming","tools","professional"],
 "skill_keywords":["javascript","html5","css3","typescript","react","next.js","github","git","vercel","cloudflare"],
 "certifications":["html","css","web development","github","javascript","react","software development"]},
 "general":{"label":"General / All-Rounder","filename":"portfolio.pdf",
 "projects":[{"label":"QuantumInsight","aliases":["quantuminsight"]},{"label":"ResQRoute AI","aliases":["resqroute ai"]},{"label":"KANOON AI","aliases":["kanoon ai"]},{"label":"Personal Finance Tracker","aliases":["personal finance tracker"]},{"label":"Classroom Automation System","aliases":["smart classroom automation"]}],
 "skills":["programming","artificial intelligence","backend","tools","professional"],
 "skill_keywords":[],
 "certifications":["artificial intelligence","agentic ai","large language models","prompting","open source","github","mysql","sql","web development","aws cloud","python","programming","quantum"]}
}
MAX_CERTIFICATIONS = 7

SCHOOL_EDUCATION_PATTERN = re.compile(
    r"\\b(?:HSC|SSC|10th|12th|"
    r"higher\\s+secondary|senior\\s+secondary|"
    r"secondary\\s+school|secondary\\s+certificate|"
    r"higher\\s+school\\s+certificate|matriculation)\\b",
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


def select_certifications(certifications, priority_keywords):
    # Keep the exact seven certificates requested for every role CV.
    requested = [
        "MySQL for Beginners",
        "SQL (Basic)",
        "Getting Started with Artificial Intelligence",
        "What is Open Source?",
        "Introduction to Agentic AI on AWS",
        "GitHub Tutorial: Beginner's Training Guide",
        "Introduction to AWS Cloud Game Development",
    ]

    by_title = {
        normalize(item.split(" — ", 1)[0]): item
        for item in certifications
    }

    missing = [title for title in requested if normalize(title) not in by_title]
    if missing:
        raise ValueError(
            "Required certifications missing from certificates.json: "
            + ", ".join(missing)
        )

    # Rank the seven required certificates for the selected role while
    # retaining every requested certificate in the generated CV.
    def score(item):
        value = item.lower()
        return sum(1 for keyword in priority_keywords if keyword in value)

    selected = [by_title[normalize(title)] for title in requested]
    return sorted(
        enumerate(selected),
        key=lambda pair: (-score(pair[1]), pair[0]),
    ) and [
        item for _, item in sorted(
            enumerate(selected),
            key=lambda pair: (-score(pair[1]), pair[0]),
        )
    ]


def project_matches(project, aliases):
    project_name = normalize(project.get("name", ""))

    if not project_name:
        return False

    return any(
        normalize(alias) in project_name
        or project_name in normalize(alias)
        for alias in aliases
    )


def select_projects(projects, selected_projects):
    selected = []
    missing = []

    for wanted in selected_projects:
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


def extract_portfolio(role_key):
    profile = ROLE_PROFILES[role_key]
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

    projects = select_projects(all_projects, profile["projects"])

    # CERTIFICATIONS
    all_certifications = extract_certifications()
    certifications = select_certifications(all_certifications, profile["certifications"])

    # TECHNICAL SKILLS — include every requested technical category
    # and every skill in every role-specific CV. Role keywords only change
    # the order, never remove skills.
    category_order = [
        ("Programming & Web Development", ["programming", "web development"]),
        ("Artificial Intelligence & Machine Learning", ["artificial intelligence"]),
        ("Backend & Databases", ["backend", "databases"]),
        ("Tools & Platforms", ["tools", "platforms"]),
    ]

    skills = {}
    extracted_panels = {}

    for panel in soup.select(".skill-panel"):
        heading = clean(panel.select_one("h3"))
        values = unique([
            clean(item)
            for item in panel.select(".skill-tech strong")
        ])
        if heading and values:
            extracted_panels[normalize(heading)] = (heading, values)

    preferred_skills = profile.get("skill_keywords", [])

    for output_heading, aliases in category_order:
        match = next(
            (
                extracted_panels[normalize(source_heading)]
                for source_heading, values in extracted_panels.values()
                if any(
                    normalize(alias) in normalize(source_heading)
                    or normalize(source_heading) in normalize(alias)
                    for alias in aliases
                )
            ),
            None,
        )

        if not match:
            raise ValueError(
                f"Required technical skill category not found: {output_heading}"
            )

        source_heading, values = match

        def skill_score(value):
            normalized_value = normalize(value)
            return sum(
                1 for keyword in preferred_skills
                if normalize(keyword) in normalized_value
                or normalized_value in normalize(keyword)
            )

        values = [
            value for _, value in sorted(
                enumerate(values),
                key=lambda pair: (-skill_score(pair[1]), pair[0]),
            )
        ]

        skills[output_heading] = values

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


def generate(role_key):
    profile = ROLE_PROFILES[role_key]
    output_pdf = ROOT / profile["filename"]
    output_docx = (ROOT / "Mohammad_Bilal_Shaikh_Generated.docx" if role_key == "general" else ROOT / f"Mohammad_Bilal_Shaikh_{role_key.replace('-', '_')}.docx")
    if not TEMPLATE.exists():
        raise FileNotFoundError(
            f"CV template missing: {TEMPLATE}"
        )

    data = extract_portfolio(role_key)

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
    document.save(output_docx)

    # PDF CONVERSION
    converted = ROOT / f"{output_docx.stem}.pdf"

    if converted.exists():
        converted.unlink()

    subprocess.run([
        "libreoffice",
        "--headless",
        "--convert-to",
        "pdf",
        "--outdir",
        str(ROOT),
        str(output_docx),
    ], check=True)

    if not converted.exists():
        raise RuntimeError(
            "LibreOffice did not generate the CV PDF."
        )

    converted.replace(output_pdf)

    # VERIFY GENERATED DOCX CONTENT
    verification = Document(output_docx)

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
    print(f"Target role: {profile['label']}")
    print(f"PDF: {output_pdf}")


if __name__ == "__main__":
    for role in ROLE_PROFILES:
        print("\\n" + "=" * 60)
        generate(role)
