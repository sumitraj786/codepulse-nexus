"""Generate all placeholder images for the CodePulse Nexus WILP report."""
import os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch, Rectangle, Circle, Polygon
from matplotlib.lines import Line2D

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "report_images")
os.makedirs(OUT, exist_ok=True)

# Color palette (dark theme inspired by the project)
BG = "#0f172a"
PANEL = "#1e293b"
PANEL2 = "#273449"
ACCENT = "#38bdf8"      # cyan
ACCENT2 = "#a78bfa"     # purple
ACCENT3 = "#34d399"     # green
ACCENT4 = "#fbbf24"     # amber
ACCENT5 = "#f87171"     # red
TEXT = "#e2e8f0"
MUTED = "#94a3b8"

plt.rcParams["figure.facecolor"] = BG
plt.rcParams["axes.facecolor"] = BG
plt.rcParams["savefig.facecolor"] = BG
plt.rcParams["text.color"] = TEXT
plt.rcParams["font.family"] = "DejaVu Sans"


def box(ax, x, y, w, h, label, fc=PANEL, ec=ACCENT, lw=1.5, fs=8, text_color=TEXT, sub=None):
    rect = FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.12",
                          linewidth=lw, edgecolor=ec, facecolor=fc, mutation_scale=12)
    ax.add_patch(rect)
    cy = y + h / 2
    if sub:
        ax.text(x + w / 2, cy + h * 0.18, label, ha="center", va="center", fontsize=fs,
                fontweight="bold", color=text_color)
        ax.text(x + w / 2, cy - h * 0.22, sub, ha="center", va="center", fontsize=fs - 2,
                color=MUTED)
    else:
        ax.text(x + w / 2, cy, label, ha="center", va="center", fontsize=fs,
                fontweight="bold", color=text_color)
    return (x, y, w, h)


def arrow(ax, x1, y1, x2, y2, color=ACCENT, lw=1.8, style="-|>", ls="-"):
    a = FancyArrowPatch((x1, y1), (x2, y2), arrowstyle=style, mutation_scale=14,
                        linewidth=lw, color=color, linestyle=ls)
    ax.add_patch(a)


def setup_ax(title, w=11, h=7.5):
    fig, ax = plt.subplots(figsize=(w, h))
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 100)
    ax.axis("off")
    if title:
        ax.text(50, 97.5, title, ha="center", va="center", fontsize=13,
                fontweight="bold", color=TEXT)
    return fig, ax


def save(fig, name, dpi=150):
    path = os.path.join(OUT, name)
    fig.savefig(path, dpi=dpi, bbox_inches="tight", facecolor=BG)
    plt.close(fig)
    print(f"Saved {path}")


# --------------------------------------------------------------------------
# Figure 5.1 - System Architecture
# --------------------------------------------------------------------------
def fig_51():
    fig, ax = setup_ax("CodePulse Nexus - System Architecture")
    # Client layer
    box(ax, 3, 86, 28, 10, "Client Layer", fc=PANEL2, ec=ACCENT)
    box(ax, 5, 88, 11, 6, "Angular\nWeb App", fc=PANEL, ec=ACCENT3)
    box(ax, 18, 88, 11, 6, "External\nIntegrations", fc=PANEL, ec=ACCENT3)

    # API Gateway
    box(ax, 40, 88, 22, 8, "API Gateway", fc=PANEL2, ec=ACCENT2)
    box(ax, 42, 89.5, 18, 5, "Auth + Routing + Rate Limit", fc=PANEL, ec=ACCENT2, fs=7)

    # Services row 1
    box(ax, 5, 62, 17, 14, "Auth Service", fc=PANEL, ec=ACCENT, sub="JWT · Register · Login · Refresh")
    box(ax, 26, 62, 17, 14, "Core Service", fc=PANEL, ec=ACCENT, sub="Projects · Teams · Sprints · Tasks · Dependencies")
    box(ax, 47, 62, 17, 14, "Notification\nService", fc=PANEL, ec=ACCENT, sub="In-app · Email · Events")
    box(ax, 68, 62, 17, 14, "Reporting\nService", fc=PANEL, ec=ACCENT, sub="Reports · Export · KPI")

    # Services row 2
    box(ax, 5, 38, 17, 14, "AI Gateway", fc=PANEL, ec=ACCENT2, sub="Timeout · Retry · Circuit Breaker · Fallback")
    box(ax, 26, 38, 30, 14, "FastAPI AI Service", fc=PANEL2, ec=ACCENT2,
        sub="Rule Engines · ML Models · Explainability · Recommendations")

    # Data layer
    box(ax, 68, 38, 17, 14, "PostgreSQL", fc=PANEL, ec=ACCENT4, sub="Core Database")
    box(ax, 5, 14, 17, 12, "Redis", fc=PANEL, ec=ACCENT4, sub="Cache")
    box(ax, 26, 14, 17, 12, "RabbitMQ", fc=PANEL, ec=ACCENT4, sub="Async Messaging")
    box(ax, 47, 14, 17, 12, "Model Store", fc=PANEL, ec=ACCENT4, sub="Registry + Manifests")

    # Arrows
    arrow(ax, 36, 91, 40, 92, color=MUTED)
    arrow(ax, 51, 88, 51, 76, color=MUTED)
    arrow(ax, 13.5, 76, 13.5, 70, color=MUTED)
    arrow(ax, 34.5, 76, 34.5, 70, color=MUTED)
    arrow(ax, 55.5, 76, 55.5, 70, color=MUTED)
    arrow(ax, 76.5, 76, 76.5, 70, color=MUTED)
    arrow(ax, 13.5, 62, 13.5, 52, color=MUTED)
    arrow(ax, 41, 52, 41, 46, color=ACCENT2)
    arrow(ax, 56, 52, 56, 46, color=ACCENT2)
    arrow(ax, 41, 45, 68, 45, color=ACCENT4, ls="--")
    arrow(ax, 76.5, 52, 76.5, 26, color=ACCENT4, ls="--")
    arrow(ax, 13.5, 38, 13.5, 26, color=ACCENT4, ls="--")
    arrow(ax, 34.5, 38, 34.5, 26, color=ACCENT4, ls="--")
    arrow(ax, 55.5, 38, 55.5, 26, color=ACCENT4, ls="--")
    save(fig, "fig_5_1_architecture.png")


# --------------------------------------------------------------------------
# Figure 5.2 - Service Interaction Flow
# --------------------------------------------------------------------------
def fig_52():
    fig, ax = setup_ax("Service Interaction Flow", w=11, h=6)
    box(ax, 2, 40, 14, 16, "Angular\nFrontend", fc=PANEL, ec=ACCENT3)
    box(ax, 40, 40, 14, 16, "API Gateway", fc=PANEL, ec=ACCENT2)
    box(ax, 72, 62, 16, 14, "Core Service", fc=PANEL, ec=ACCENT)
    box(ax, 72, 36, 16, 14, "AI Service", fc=PANEL, ec=ACCENT2)
    box(ax, 72, 10, 16, 14, "Reporting\nService", fc=PANEL, ec=ACCENT)

    arrow(ax, 16, 48, 40, 48, color=ACCENT3)
    ax.text(28, 50.5, "HTTPS / REST", fontsize=6, color=MUTED, ha="center")
    arrow(ax, 54, 52, 72, 66, color=ACCENT)
    ax.text(63, 63, "JWT Bearer", fontsize=6, color=MUTED, ha="center")
    arrow(ax, 54, 44, 72, 44, color=ACCENT2)
    ax.text(63, 46.5, "Predict / Explain", fontsize=6, color=MUTED, ha="center")
    arrow(ax, 54, 36, 72, 20, color=ACCENT)
    ax.text(63, 31, "Report export", fontsize=6, color=MUTED, ha="center")
    # return arrows
    arrow(ax, 80, 62, 80, 56, color=MUTED)
    arrow(ax, 80, 50, 80, 44, color=MUTED, ls="--")
    save(fig, "fig_5_2_interaction_flow.png")


# --------------------------------------------------------------------------
# Figure 6.1 - ER Diagram
# --------------------------------------------------------------------------
def fig_61():
    fig, ax = setup_ax("Database Entity Relationship Diagram", w=11, h=8)
    entities = [
        ("users", 2, 78, "id, email, password_hash, role, created_at"),
        ("teams", 2, 52, "id, name, description, created_at"),
        ("projects", 30, 78, "id, name, description, status, start_date"),
        ("sprints", 62, 78, "id, project_id, name, start_date, end_date, status"),
        ("tasks", 62, 52, "id, sprint_id, title, story_points, status, priority"),
        ("team_members", 2, 26, "id, team_id, user_id, role"),
        ("task_dependencies", 62, 26, "id, task_id, depends_on_task_id"),
        ("risk_predictions", 30, 52, "id, sprint_id, risk_score, risk_level, factors"),
        ("ai_recommendations", 30, 26, "id, prediction_id, category, priority, action"),
    ]
    for name, x, y, attrs in entities:
        box(ax, x, y, 24, 18, name, fc=PANEL, ec=ACCENT)
        ax.text(x + 12, y + 8, attrs, fontsize=5.5, color=MUTED, ha="center", va="center")
    # relations
    arrow(ax, 26, 68, 30, 68, color=MUTED)   # users-teams via team_members
    arrow(ax, 26, 44, 30, 44, color=MUTED)   # projects-sprints (via pk)
    arrow(ax, 42, 68, 62, 68, color=MUTED)   # projects-sprints
    arrow(ax, 74, 68, 74, 62, color=MUTED)   # sprints-tasks
    arrow(ax, 74, 42, 74, 36, color=MUTED)   # tasks-deps
    arrow(ax, 42, 42, 30, 42, color=MUTED)   # tasks-risk? -> risk_predictions
    arrow(ax, 42, 36, 30, 36, color=MUTED)   # risk-rec
    save(fig, "fig_6_1_er_diagram.png")


# --------------------------------------------------------------------------
# Figure 7.1 - Rule-based Prediction Flow
# --------------------------------------------------------------------------
def fig_71():
    fig, ax = setup_ax("Phase 1 - Rule-Based Prediction Flow", w=11, h=6)
    box(ax, 2, 60, 16, 14, "Sprint Data", fc=PANEL, ec=ACCENT3)
    box(ax, 22, 60, 16, 14, "Feature Extraction", fc=PANEL, ec=ACCENT)
    box(ax, 42, 60, 20, 14, "Weighted Rule Scoring", fc=PANEL2, ec=ACCENT4,
        sub="completion 30% · delay 25% · blocked 20% · workload 15% · overdue 10%")
    box(ax, 66, 60, 16, 14, "Thresholds\nLow < 40 · High ≥ 70", fc=PANEL, ec=ACCENT2)
    box(ax, 86, 60, 12, 14, "Risk Level\n+ Score", fc=PANEL, ec=ACCENT3)
    arrow(ax, 18, 67, 22, 67)
    arrow(ax, 38, 67, 42, 67)
    arrow(ax, 62, 67, 66, 67)
    arrow(ax, 82, 67, 86, 67)
    save(fig, "fig_7_1_rule_flow.png")


# --------------------------------------------------------------------------
# Figure 7.2 - ML Training Pipeline
# --------------------------------------------------------------------------
def fig_72():
    fig, ax = setup_ax("Phase 2 - Machine-Learning Training Pipeline", w=11, h=7)
    steps = [
        (2, 60, "Historical / Synthetic\nEngineering Data", ACCENT3),
        (20, 60, "Feature Preparation\n+ Bounds Clamping", ACCENT),
        (38, 60, "Label Encoding\n+ Train/Test Split", ACCENT),
        (56, 60, "Model Training\n(RandomForest etc.)", ACCENT4),
        (74, 60, "Evaluation\n(Accuracy, F1, ROC-AUC)", ACCENT2),
        (88, 60, "Model Registry\nBundle + Manifest", ACCENT3),
    ]
    for x, y, label, ec in steps:
        box(ax, x, y, 15, 22, label, fc=PANEL, ec=ec, fs=7)
    for i in range(len(steps) - 1):
        arrow(ax, steps[i][0] + 15, 71, steps[i + 1][0], 71)
    box(ax, 20, 10, 60, 16, "Retraining Loop: hyperparameter tuning · cross-validation · drift monitoring",
        fc=PANEL2, ec=ACCENT4, fs=8)
    arrow(ax, 74, 60, 80, 26, color=ACCENT4, ls="--")
    save(fig, "fig_7_2_ml_pipeline.png")


# --------------------------------------------------------------------------
# Figure 7.3 - Prediction and Explainability Flow
# --------------------------------------------------------------------------
def fig_73():
    fig, ax = setup_ax("Model Inference + Explainability Flow", w=11, h=6)
    box(ax, 2, 55, 15, 16, "Input Features\n(Validated)", fc=PANEL, ec=ACCENT3)
    box(ax, 22, 55, 16, 16, "Loaded Model\n(Registry Bundle)", fc=PANEL, ec=ACCENT2)
    box(ax, 44, 55, 16, 16, "predict_proba →\nScore + Level", fc=PANEL, ec=ACCENT4)
    box(ax, 66, 55, 16, 16, "Sanitize Output\n(0-100, finite)", fc=PANEL, ec=ACCENT)
    box(ax, 86, 55, 12, 16, "Contract\nResponse", fc=PANEL, ec=ACCENT3)
    box(ax, 44, 14, 38, 18, "Explainability\nSHAP-like Contributions + Fallback to Rule Engine",
        fc=PANEL2, ec=ACCENT2, fs=7.5)
    arrow(ax, 17, 63, 22, 63)
    arrow(ax, 38, 63, 44, 63)
    arrow(ax, 60, 63, 66, 63)
    arrow(ax, 82, 63, 86, 63)
    arrow(ax, 52, 55, 52, 32, color=ACCENT2, ls="--")
    save(fig, "fig_7_3_explainability.png")


# --------------------------------------------------------------------------
# Figure 8.1 - AI Command Center Dashboard mockup
# --------------------------------------------------------------------------
def fig_81():
    fig, ax = setup_ax("AI Command Center - Dashboard", w=12, h=7)
    # header
    box(ax, 2, 88, 96, 8, "AI COMMAND CENTER", fc=PANEL2, ec=ACCENT)
    box(ax, 2, 66, 30, 18, "AI Risk Pulse", fc=PANEL, ec=ACCENT2)
    box(ax, 36, 66, 28, 18, "Delivery Health", fc=PANEL, ec=ACCENT3)
    box(ax, 68, 66, 30, 18, "Active Sprint Summary", fc=PANEL, ec=ACCENT4)
    box(ax, 2, 42, 58, 20, "Sprint Risk Trend", fc=PANEL, ec=ACCENT)
    box(ax, 64, 42, 34, 20, "Risk Distribution", fc=PANEL, ec=ACCENT2)
    box(ax, 2, 12, 96, 26, "Recent Recommendations", fc=PANEL, ec=ACCENT3)
    # small sparklines
    xs = np.linspace(0.05, 0.95, 20)
    ys = 0.4 + 0.3 * np.sin(xs * 8) + 0.1 * xs
    ax.plot(2 + xs * 54, 44 + ys * 16, color=ACCENT, lw=1.5)
    ax.plot(2 + xs * 54, 44 + 0.35 * np.sin(xs * 11 + 1) * 16, color=ACCENT2, lw=1.5)
    # gauge-like circle
    theta = np.linspace(0, np.pi, 100)
    ax.plot(50 + 6 * np.cos(theta), 74 + 6 * np.sin(theta), color=ACCENT3, lw=2)
    ax.text(50, 74, "72%", ha="center", fontsize=12, fontweight="bold", color=ACCENT3)
    save(fig, "fig_8_1_command_center.png")


# --------------------------------------------------------------------------
# Figure 8.2 - Risk Dependency Network
# --------------------------------------------------------------------------
def fig_82():
    rng = np.random.default_rng(42)
    fig, ax = setup_ax("Interactive Risk Dependency Network", w=11, h=7)
    n = 16
    pos = {i: (rng.uniform(8, 92), rng.uniform(15, 85)) for i in range(n)}
    edges = [(i, (i + 3) % n) for i in range(n)] + [(i, (i + 7) % n) for i in range(n)]
    for i, j in edges:
        x1, y1 = pos[i]; x2, y2 = pos[j]
        ax.plot([x1, x2], [y1, y2], color=MUTED, lw=0.8, alpha=0.6, zorder=1)
    sizes = rng.integers(150, 900, n)
    colors = [ACCENT5 if sizes[i] > 600 else (ACCENT4 if sizes[i] > 400 else ACCENT3) for i in range(n)]
    for i in range(n):
        ax.scatter(pos[i][0], pos[i][1], s=sizes[i], color=colors[i],
                   edgecolors=TEXT, linewidths=1.2, zorder=2)
    # highlight risk node
    hot = int(np.argmax(sizes))
    ax.scatter(pos[hot][0], pos[hot][1], s=sizes[hot] + 80, facecolors="none",
               edgecolors=ACCENT5, linewidths=2.5, zorder=3)
    ax.text(pos[hot][0], pos[hot][1] - 5, "HIGH RISK", ha="center", fontsize=8,
            fontweight="bold", color=ACCENT5)
    save(fig, "fig_8_2_dependency_network.png")


# --------------------------------------------------------------------------
# Figure 8.3 - Teams Intelligence
# --------------------------------------------------------------------------
def fig_83():
    fig, ax = setup_ax("Teams Intelligence - Burnout & Workload Analytics", w=11, h=6.5)
    # bar chart of workload per team
    teams = ["Alpha", "Beta", "Gamma", "Delta", "Epsilon"]
    wl = [72, 88, 55, 66, 91]
    bars = ax.bar(np.arange(5) * 8 + 8, wl, width=5, color=[ACCENT3, ACCENT4, ACCENT3, ACCENT3, ACCENT5],
                  edgecolor=TEXT, linewidth=0.8)
    ax.set_xticks(np.arange(5) * 8 + 10.5, teams, color=TEXT, fontsize=7)
    ax.set_ylabel("Workload %", color=MUTED, fontsize=7)
    ax.axhline(80, color=ACCENT4, lw=1, ls="--")
    ax.text(0.5, 83, "Risk threshold 80%", color=ACCENT4, fontsize=6)
    ax.tick_params(colors=MUTED)
    for s in ax.spines.values():
        s.set_color(MUTED)
    # burnout heatmap
    data = np.random.default_rng(7).uniform(0, 100, (5, 8))
    ax2 = fig.add_axes([0.55, 0.18, 0.36, 0.55])
    im = ax2.imshow(data, cmap="RdYlGn_r", aspect="auto")
    ax2.set_xticks(range(8), [f"W{k+1}" for k in range(8)], fontsize=5, color=TEXT)
    ax2.set_yticks(range(5), teams, fontsize=5, color=TEXT)
    ax2.set_title("Burnout Heatmap", color=TEXT, fontsize=8)
    ax2.tick_params(colors=MUTED)
    plt.colorbar(im, ax=ax2, fraction=0.05)
    save(fig, "fig_8_3_teams_intelligence.png")


# --------------------------------------------------------------------------
# Figure 8.4 - Recommendations Center
# --------------------------------------------------------------------------
def fig_84():
    fig, ax = setup_ax("AI Recommendations Center", w=11, h=6.5)
    recs = [
        ("HIGH", "Reassign blocked tasks in Sprint 12 - 5 tasks blocked > 3 days", ACCENT5),
        ("MEDIUM", "Reduce review queue: 12 PRs waiting > 48 hours", ACCENT4),
        ("LOW", "Balance workload: Epsilon team at 91% capacity", ACCENT3),
        ("MEDIUM", "Schedule pair review session for risk-critical modules", ACCENT4),
        ("HIGH", "Resolve dependency cycle detected in payment service", ACCENT5),
    ]
    y = 80
    for i, (level, text, c) in enumerate(recs):
        box(ax, 3, y - i * 15, 94, 12, "", fc=PANEL, ec=c)
        ax.text(8, y - i * 15 + 6, level, fontsize=7, fontweight="bold", color=c)
        ax.text(20, y - i * 15 + 6, text, fontsize=7.5, color=TEXT)
        ax.text(93, y - i * 15 + 6, "Details →", fontsize=6, color=ACCENT, ha="right")
    save(fig, "fig_8_4_recommendations.png")


# --------------------------------------------------------------------------
# Figure 9.1 - Docker Compose Topology
# --------------------------------------------------------------------------
def fig_91():
    fig, ax = setup_ax("Local Development - Docker Compose Topology", w=11, h=7)
    box(ax, 40, 84, 22, 12, "Docker Compose", fc=PANEL2, ec=ACCENT)
    box(ax, 4, 60, 18, 14, "auth-service\n(Spring Boot)", fc=PANEL, ec=ACCENT)
    box(ax, 26, 60, 18, 14, "core-service\n(Spring Boot)", fc=PANEL, ec=ACCENT)
    box(ax, 48, 60, 18, 14, "notification\nservice", fc=PANEL, ec=ACCENT)
    box(ax, 70, 60, 18, 14, "reporting\nservice", fc=PANEL, ec=ACCENT)
    box(ax, 4, 32, 18, 14, "ai-service\n(FastAPI)", fc=PANEL, ec=ACCENT2)
    box(ax, 26, 32, 18, 14, "ai-gateway", fc=PANEL, ec=ACCENT2)
    box(ax, 48, 32, 18, 14, "angular\nfrontend", fc=PANEL, ec=ACCENT3)
    box(ax, 4, 6, 18, 12, "PostgreSQL", fc=PANEL, ec=ACCENT4)
    box(ax, 26, 6, 18, 12, "Redis", fc=PANEL, ec=ACCENT4)
    box(ax, 48, 6, 18, 12, "RabbitMQ", fc=PANEL, ec=ACCENT4)
    arrow(ax, 51, 84, 13, 74, color=MUTED)
    arrow(ax, 51, 84, 35, 74, color=MUTED)
    arrow(ax, 51, 84, 57, 74, color=MUTED)
    arrow(ax, 51, 84, 79, 74, color=MUTED)
    arrow(ax, 51, 84, 13, 46, color=ACCENT2, ls="--")
    arrow(ax, 51, 84, 35, 46, color=ACCENT2, ls="--")
    arrow(ax, 51, 84, 57, 46, color=ACCENT3, ls="--")
    save(fig, "fig_9_1_docker_topology.png")


# --------------------------------------------------------------------------
# Figure 11.1 - Risk factor contributions
# --------------------------------------------------------------------------
def fig_111():
    fig, ax = setup_ax("Contribution of Risk Factors to Sprint Risk", w=10, h=6)
    factors = ["Blocked tasks", "Review delay", "Overdue tasks", "Workload", "Low completion", "Dependency risk"]
    values = [92, 78, 65, 54, 41, 22]
    bars = ax.barh(np.arange(len(factors))[::-1], values,
                   color=[ACCENT5, ACCENT4, ACCENT4, ACCENT, ACCENT, ACCENT3], edgecolor=TEXT, linewidth=0.8)
    ax.set_yticks(np.arange(len(factors))[::-1], factors, color=TEXT, fontsize=8)
    ax.set_xlabel("Contribution (%)", color=MUTED, fontsize=7)
    ax.set_xlim(0, 100)
    for i, v in enumerate(values):
        ax.text(v + 2, len(factors) - 1 - i, f"{v}%", va="center", fontsize=7, color=TEXT)
    for s in ax.spines.values():
        s.set_color(MUTED)
    ax.tick_params(colors=MUTED)
    save(fig, "fig_11_1_risk_factors.png")


# --------------------------------------------------------------------------
# Figure 11.2 - Team burnout / capacity
# --------------------------------------------------------------------------
def fig_112():
    fig, ax = setup_ax("Team Burnout / Capacity Trend", w=10, h=6)
    weeks = np.arange(1, 13)
    rng = np.random.default_rng(11)
    cap = 60 + 20 * np.sin(weeks / 2) + rng.uniform(-4, 4, 12)
    burn = np.clip(20 + 10 * np.cos(weeks / 3) + rng.uniform(-3, 3, 12), 0, 100)
    ax.plot(weeks, cap, marker="o", color=ACCENT, lw=2, label="Capacity")
    ax.plot(weeks, burn, marker="s", color=ACCENT5, lw=2, label="Burnout signal")
    ax.axhline(80, color=ACCENT4, ls="--", lw=1)
    ax.text(11.2, 81.5, "High-burnout threshold", color=ACCENT4, fontsize=7)
    ax.set_xlabel("Week", color=MUTED, fontsize=8)
    ax.set_ylabel("Index", color=MUTED, fontsize=8)
    ax.legend(facecolor=PANEL, edgecolor=MUTED, labelcolor=TEXT, fontsize=8)
    for s in ax.spines.values():
        s.set_color(MUTED)
    ax.tick_params(colors=MUTED)
    save(fig, "fig_11_2_burnout_capacity.png")


if __name__ == "__main__":
    fig_51()
    fig_52()
    fig_61()
    fig_71()
    fig_72()
    fig_73()
    fig_81()
    fig_82()
    fig_83()
    fig_84()
    fig_91()
    fig_111()
    fig_112()
    print("All images generated in", OUT)
