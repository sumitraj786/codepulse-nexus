"""Insert generated images into the CodePulse Nexus WILP report at placeholders."""
import os
from docx import Document
from docx.shared import Inches

SRC = r"C:\Users\sumit\Desktop\CodePulse-Nexus\CodePulse_Nexus_WILP_Final_Project_Report_45_Page_Template.docx"
DST = r"C:\Users\sumit\Desktop\CodePulse-Nexus\CodePulse_Nexus_WILP_Final_Project_Report.docx"
IMG = os.path.join(os.path.dirname(os.path.abspath(__file__)), "report_images")

doc = Document(SRC)

# map placeholder keywords -> image file
MAP = [
    ("[FIGURE 5.2:", "fig_5_2_interaction_flow.png"),
    ("Figure 5.1: CodePulse Nexus System Architecture Diagram", "fig_5_1_architecture.png"),
    ("Figure 5.2: Flow for frontend", "fig_5_2_interaction_flow.png"),
    ("Figure 6.1: Entity Relationship Diagram", "fig_6_1_er_diagram.png"),
    ("Figure 7.1: Rule-Based Prediction Flow", "fig_7_1_rule_flow.png"),
    ("Insert Figure 7.2", "fig_7_2_ml_pipeline.png"),
    ("Figure 7.3: Prediction and Explainability Flow", "fig_7_3_explainability.png"),
    ("Figure 8.1: AI Command Center Screenshot", "fig_8_1_command_center.png"),
    ("Figure 8.2: Screenshot of Interactive Risk Dependency Network", "fig_8_2_dependency_network.png"),
    ("Figure 8.3: Screenshot of Teams Intelligence", "fig_8_3_teams_intelligence.png"),
    ("Figure 8.4 Recommendation Center Screen", "fig_8_4_recommendations.png"),
    ("Insert Figure 9.1", "fig_9_1_docker_topology.png"),
    ("Figure 11.1: Graphical Display of the Contribute", "fig_11_1_risk_factors.png"),
    ("Figure 11.2: Team Burnout / Capacity Result", "fig_11_2_burnout_capacity.png"),
    # Appendices
    ("PLACEHOLDER: Insert final architecture diagram", "fig_5_1_architecture.png"),
    ("PLACEHOLDER: Insert service-to-service interaction diagram", "fig_5_2_interaction_flow.png"),
    ("PLACEHOLDER: Insert AI prediction flow diagram", "fig_7_3_explainability.png"),
    ("PLACEHOLDER: Insert final ER diagram", "fig_6_1_er_diagram.png"),
    ("PLACEHOLDER: Insert database migration summary", "fig_9_1_docker_topology.png"),
    ("PLACEHOLDER: Insert AI Command Center screenshot", "fig_8_1_command_center.png"),
    ("PLACEHOLDER: Insert Risk Intelligence screenshot", "fig_8_2_dependency_network.png"),
    ("PLACEHOLDER: Insert Teams Intelligence screenshot", "fig_8_3_teams_intelligence.png"),
    ("PLACEHOLDER: Insert Recommendations Center screenshot", "fig_8_4_recommendations.png"),
]


def insert_image_before(paragraph, image_path, width=6.0):
    """Insert an image run at the start of the given paragraph."""
    if not os.path.exists(image_path):
        print(f"  ! image missing: {image_path}")
        return
    new_p = paragraph.insert_paragraph_before()
    run = new_p.add_run()
    run.add_picture(image_path, width=Inches(width))
    # center it
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    new_p.alignment = WD_ALIGN_PARAGRAPH.CENTER


inserted = set()
for p in doc.paragraphs:
    text = p.text.strip()
    if not text:
        continue
    # appendix placeholders should always get their own image copy
    is_appendix = "PLACEHOLDER: Insert" in text
    for key, img in MAP:
        if key.lower() in text.lower() and (is_appendix or img not in inserted):
            insert_image_before(p, os.path.join(IMG, img))
            inserted.add(img)
            print(f"Inserted {img} before: {text[:70]}...")
            break

doc.save(DST)
print(f"\nSaved final document to {DST}")
print(f"Inserted {len(inserted)} unique images")
