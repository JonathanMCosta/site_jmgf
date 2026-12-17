"""Gera apresentação PowerPoint do ecossistema Sanavita."""
from __future__ import annotations

from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Inches, Pt

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
SISTEMA = ASSETS / "sistema"
CAPTURAS = ASSETS / "capturas"
OUT = ROOT / "Sanavita-Apresentacao.pptx"

NAVY = RGBColor(12, 37, 64)
TEAL = RGBColor(15, 107, 92)
WHITE = RGBColor(255, 255, 255)
GRAY = RGBColor(90, 100, 112)


def set_slide_bg(slide, rgb: RGBColor) -> None:
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = rgb


def add_title_slide(prs: Presentation) -> None:
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_slide_bg(slide, NAVY)
    box = slide.shapes.add_textbox(Inches(0.8), Inches(2.2), Inches(8.4), Inches(2.5))
    tf = box.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "Sanavita"
    p.font.size = Pt(48)
    p.font.bold = True
    p.font.color.rgb = WHITE
    p2 = tf.add_paragraph()
    p2.text = "Ecossistema de gestão em saúde"
    p2.font.size = Pt(24)
    p2.font.color.rgb = RGBColor(200, 220, 235)
    p3 = tf.add_paragraph()
    p3.text = "Sistema clínico · Portal do paciente · Painel de controle"
    p3.font.size = Pt(16)
    p3.font.color.rgb = RGBColor(180, 200, 215)
    foot = slide.shapes.add_textbox(Inches(0.8), Inches(6.5), Inches(8), Inches(0.4))
    foot.text_frame.text = "JMGF — apresentação comercial"
    foot.text_frame.paragraphs[0].font.size = Pt(12)
    foot.text_frame.paragraphs[0].font.color.rgb = RGBColor(150, 170, 190)


def add_bullets_slide(prs: Presentation, title: str, bullets: list[str], subtitle: str = "") -> None:
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_slide_bg(slide, WHITE)
    t = slide.shapes.add_textbox(Inches(0.7), Inches(0.45), Inches(9), Inches(0.7))
    t.text_frame.text = title
    t.text_frame.paragraphs[0].font.size = Pt(30)
    t.text_frame.paragraphs[0].font.bold = True
    t.text_frame.paragraphs[0].font.color.rgb = NAVY

    top = Inches(1.35)
    if subtitle:
        sub = slide.shapes.add_textbox(Inches(0.7), Inches(1.15), Inches(9), Inches(0.5))
        sub.text_frame.text = subtitle
        sub.text_frame.paragraphs[0].font.size = Pt(14)
        sub.text_frame.paragraphs[0].font.color.rgb = GRAY
        top = Inches(1.65)

    body = slide.shapes.add_textbox(Inches(0.85), top, Inches(8.8), Inches(5))
    tf = body.text_frame
    tf.word_wrap = True
    for i, item in enumerate(bullets):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.text = item
        p.level = 0
        p.font.size = Pt(18)
        p.font.color.rgb = RGBColor(40, 48, 58)
        p.space_after = Pt(10)


def add_image_slide(
    prs: Presentation,
    title: str,
    image_path: Path,
    caption: str,
    section: str = "",
) -> None:
    if not image_path.is_file():
        add_bullets_slide(
            prs,
            title,
            [f"Imagem não encontrada: {image_path.name}", caption],
            section,
        )
        return

    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_slide_bg(slide, RGBColor(248, 250, 252))

    if section:
        tag = slide.shapes.add_textbox(Inches(0.65), Inches(0.35), Inches(3), Inches(0.35))
        tag.text_frame.text = section.upper()
        tag.text_frame.paragraphs[0].font.size = Pt(11)
        tag.text_frame.paragraphs[0].font.bold = True
        tag.text_frame.paragraphs[0].font.color.rgb = TEAL

    t = slide.shapes.add_textbox(Inches(0.65), Inches(0.62), Inches(9), Inches(0.55))
    t.text_frame.text = title
    t.text_frame.paragraphs[0].font.size = Pt(26)
    t.text_frame.paragraphs[0].font.bold = True
    t.text_frame.paragraphs[0].font.color.rgb = NAVY

    slide.shapes.add_picture(
        str(image_path),
        Inches(0.65),
        Inches(1.2),
        width=Inches(8.7),
    )

    cap = slide.shapes.add_textbox(Inches(0.65), Inches(6.85), Inches(8.8), Inches(0.55))
    cap.text_frame.word_wrap = True
    cap.text_frame.text = caption
    cap.text_frame.paragraphs[0].font.size = Pt(12)
    cap.text_frame.paragraphs[0].font.color.rgb = GRAY


def add_section_slide(prs: Presentation, title: str, subtitle: str) -> None:
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_slide_bg(slide, TEAL)
    box = slide.shapes.add_textbox(Inches(0.9), Inches(2.6), Inches(8.2), Inches(2))
    tf = box.text_frame
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(40)
    p.font.bold = True
    p.font.color.rgb = WHITE
    p2 = tf.add_paragraph()
    p2.text = subtitle
    p2.font.size = Pt(18)
    p2.font.color.rgb = RGBColor(220, 245, 238)


def main() -> None:
    prs = Presentation()
    prs.slide_width = Inches(10)
    prs.slide_height = Inches(7.5)

    add_title_slide(prs)

    add_bullets_slide(
        prs,
        "Visão geral",
        [
            "Sanavita é uma plataforma SaaS para gestão de clínicas e operação assistencial.",
            "Três frentes complementares: sistema da clínica (ERP web), portal do paciente e painel de controle da plataforma.",
            "Arquitetura modular (API FastAPI + frontends React), multi-clínica e preparada para nuvem.",
            "Comercialização e operação pela JMGF.",
        ],
    )

    sistema_slides = [
        ("bi-dashboard.png", "Business Intelligence", "Indicadores e relatórios para gestão com visão consolidada."),
        ("agenda.png", "Agenda clínica", "Visão de horários, médicos e ocupação da recepção."),
        ("agendar-consulta.png", "Agendamento", "Fluxo de marcação de consulta com dados do paciente e convênio."),
        ("consulta-detalhe.png", "Detalhe da consulta", "Informações do atendimento em um único lugar."),
        ("clinicas.png", "Multi-clínica", "Cadastro e gestão de unidades no mesmo ambiente."),
        ("usuarios-lista.png", "Usuários", "Controle de equipe, status e perfis de acesso."),
        ("perfis-acesso.png", "Perfis e permissões", "RBAC por função: recepção, médico, gestão."),
    ]

    add_section_slide(
        prs,
        "Sistema Sanavita",
        "Aplicação web para operação da clínica (clinica-app)",
    )

    add_bullets_slide(
        prs,
        "Módulos do sistema clínico",
        [
            "Agenda, pacientes, corpo clínico e prontuário",
            "Financeiro, contas e relatórios (BI)",
            "Documentos, estoque e compras (conforme perfil)",
            "Integração com portal do paciente via API",
        ],
        "Frontend: clinica-app · Backend: sanavita_api",
    )

    for filename, title, caption in sistema_slides:
        add_image_slide(
            prs,
            title,
            SISTEMA / filename,
            caption,
            section="Sistema clínico",
        )

    add_section_slide(
        prs,
        "Portal do paciente",
        "Canal digital para o paciente (sanavita_patient_portal)",
    )

    add_bullets_slide(
        prs,
        "Portal do paciente — benefícios",
        [
            "Login seguro e área autenticada por paciente",
            "Consultas, exames, documentos e financeiro em self-service",
            "Agendamento e comunicação alinhados à clínica",
            "Marca e clínica ativa configuráveis por unidade",
        ],
        "Capturas geradas em ambiente de demonstração (mock E2E)",
    )

    portal_slides = [
        ("portal-login.png", "Tela de login", "Acesso do paciente ao portal."),
        ("portal-inicio.png", "Início (dashboard)", "Resumo de consultas, exames e atalhos."),
        ("portal-consultas.png", "Minhas consultas", "Listagem e acompanhamento de atendimentos."),
        ("portal-agendar.png", "Agendar", "Fluxo de solicitação de novo agendamento."),
    ]
    for filename, title, caption in portal_slides:
        add_image_slide(prs, title, CAPTURAS / filename, caption, section="Portal do paciente")

    add_section_slide(
        prs,
        "Painel de controle",
        "Administração da plataforma Sanavita (sanavita_control_panel)",
    )

    add_bullets_slide(
        prs,
        "Painel de controle — funções",
        [
            "Administração interna da plataforma (usuários do painel)",
            "Catálogo e publicação de planos SaaS no site comercial",
            "Leitura operacional do banco Sanavita para suporte e gestão",
            "API dedicada (porta 8001) e app React (porta 5174)",
        ],
    )

    add_image_slide(
        prs,
        "Login do painel",
        CAPTURAS / "painel-login.png",
        "Acesso restrito para equipe JMGF / operação da plataforma.",
        section="Painel de controle",
    )

    add_bullets_slide(
        prs,
        "Próximos passos",
        [
            "Demonstração guiada do Sanavita na sua clínica ou operação",
            "Plano de implantação, treinamento e suporte JMGF",
            "Contato: comercial@sanavita.com.br / JMGF",
        ],
        "Obrigado",
    )

    OUT.parent.mkdir(parents=True, exist_ok=True)
    prs.save(str(OUT))
    print(f"Apresentação gerada: {OUT}")


if __name__ == "__main__":
    main()