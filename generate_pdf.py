import os
import sys
import subprocess

# --- AUTOMATIC DEPENDENCY INSTALLATION ---
# Check if reportlab is installed, otherwise install it automatically.
try:
    import reportlab
except ImportError:
    print("[PDF Setup] Reportlab library not found. Installing automatically via pip...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "reportlab"])
    print("[PDF Setup] Reportlab installed successfully!")

from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.pdfgen import canvas

# --- CANVAS WITH PAGE NUMBERS ---
class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_elements(num_pages)
            super().showPage()
        super().save()

    def draw_page_elements(self, page_count):
        self.saveState()
        self.setFont("Helvetica", 9)
        self.setFillColor(colors.HexColor("#6b7280"))
        
        # Suppress footer on cover page
        if self._pageNumber > 1:
            # Header
            self.drawString(54, 750, "PawGlass Dropshipping Storefront - Admin Setup Guide")
            self.setStrokeColor(colors.HexColor("#e5e7eb"))
            self.setLineWidth(0.5)
            self.line(54, 742, 558, 742)
            
            # Footer
            self.drawString(54, 45, "Confidential - For Admin Eyes Only")
            page_text = f"Page {self._pageNumber} of {page_count}"
            self.drawRightString(558, 45, page_text)
            self.line(54, 58, 558, 58)
            
        self.restoreState()

def build_pdf(filename="admin_setup_guide.pdf"):
    print(f"[PDF Generator] Creating beautiful PDF guide: '{filename}'...")
    
    # 54pt margin (0.75 inch)
    doc = SimpleDocTemplate(
        filename,
        pagesize=letter,
        leftMargin=54,
        rightMargin=54,
        topMargin=72,
        bottomMargin=72
    )

    styles = getSampleStyleSheet()
    
    # --- CUSTOM PREMIUM COLOR PALETTE ---
    primary_color = colors.HexColor("#f97316") # Playful Orange
    dark_zinc = colors.HexColor("#18181b")     # Heavy Charcoal
    text_color = colors.HexColor("#27272a")    # Off-black
    muted_grey = colors.HexColor("#71717a")    # Zinc 500

    # --- CUSTOM STYLES ---
    title_style = ParagraphStyle(
        "CoverTitle",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=32,
        leading=38,
        textColor=primary_color,
        spaceAfter=15
    )
    
    subtitle_style = ParagraphStyle(
        "CoverSubtitle",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=14,
        leading=18,
        textColor=muted_grey,
        spaceAfter=40
    )

    h1_style = ParagraphStyle(
        "Header1",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=18,
        leading=22,
        textColor=dark_zinc,
        spaceBefore=20,
        spaceAfter=10,
        keepWithNext=True
    )

    h2_style = ParagraphStyle(
        "Header2",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=12,
        leading=16,
        textColor=primary_color,
        spaceBefore=12,
        spaceAfter=6,
        keepWithNext=True
    )

    body_style = ParagraphStyle(
        "BodyTextCustom",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=10,
        leading=14,
        textColor=text_color,
        spaceAfter=10
    )

    code_style = ParagraphStyle(
        "CodeTextCustom",
        parent=styles["Normal"],
        fontName="Courier",
        fontSize=9,
        leading=12,
        textColor=colors.HexColor("#06b6d4"), # Cyber cyan
        backColor=colors.HexColor("#f4f4f5"),  # Light grey
        borderPadding=6,
        spaceAfter=10
    )

    story = []

    # =========================================================================
    # PAGE 1: COVER PAGE
    # =========================================================================
    story.append(Spacer(1, 100))
    story.append(Paragraph("PAWGLASS™", ParagraphStyle("MiniTitle", fontName="Helvetica-Bold", fontSize=12, textColor=primary_color, spaceAfter=8)))
    story.append(Paragraph("Admin Setup & Hands-Free<br/>Fulfillment Manual", title_style))
    story.append(Paragraph("A Step-by-Step Guide to Automatic Dropshipping Operations, Supplier Webhooks, & AI Chatbot Support Systems", subtitle_style))
    
    # Decorative line
    line_data = [[""]]
    line_table = Table(line_data, colWidths=[504], rowHeights=[4])
    line_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), primary_color),
        ('BOTTOMPADDING', (0,0), (-1,-1), 0),
        ('TOPPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(line_table)
    story.append(Spacer(1, 150))
    
    metadata_text = """
    <b>Author:</b> Antigravity Systems Manager<br/>
    <b>Version:</b> 1.0.0 (Stable Release)<br/>
    <b>Date:</b> May 2026<br/>
    <b>Confidentiality:</b> SECURE ADMIN EYES ONLY
    """
    story.append(Paragraph(metadata_text, ParagraphStyle("Meta", fontName="Helvetica", fontSize=9, leading=14, textColor=muted_grey)))
    story.append(PageBreak())

    # =========================================================================
    # PAGE 2: ARCHITECTURE & AUTOMATED WEBHOOK
    # =========================================================================
    story.append(Paragraph("1. The Hands-Free Automated Fulfillment Workflow", h1_style))
    story.append(Paragraph(
        "The PawGlass dropshipping backend operates autonomously. When a customer purchases a pet toy, "
        "your server manages the order routing behind the scenes so that your operations remain fully hands-off.",
        body_style
    ))
    
    story.append(Paragraph("How the Webhook Operates:", h2_style))
    story.append(Paragraph(
        "1. <b>Simulated Stripe Capture</b>: Our frontend registers payment confirmation.<br/>"
        "2. <b>Fulfillment Webhook Trigger</b>: The app sends a secure POST request payload to: <br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;<b>/api/checkout</b> containing customer address, purchased SKUs, and total price.<br/>"
        "3. <b>Automated Dispatch to CJ Dropshipping / AliExpress</b>: The webhook communicates directly with "
        "the supplier's API endpoint, placing the purchase order, paying wholesale costs (45% of retail), and logging "
        "the transaction autonomously.<br/>"
        "4. <b>Tracking ID Generation</b>: The supplier generates shipping tracking numbers and estimated delivery schedules "
        "which are injected back into the store database automatically.",
        body_style
    ))

    story.append(Spacer(1, 10))
    story.append(Paragraph("Sample Webhook Payload structure:", h2_style))
    story.append(Paragraph(
        "// Secure POST body sent to /api/checkout<br/>"
        "JSON {<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;\"orderId\": \"ORD-592837\",<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;\"customer\": { \"name\": \"John Doe\", \"email\": \"john@example.com\", \"address\": \"123 Paw St\" },<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;\"items\": [{ \"id\": \"4\", \"name\": \"Laser Chase Auto-Ball\", \"price\": 39.99, \"quantity\": 1 }],<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;\"total\": 39.99,<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;\"paymentStatus\": \"SUCCESS\"<br/>"
        "}",
        code_style
    ))
    story.append(PageBreak())

    # =========================================================================
    # PAGE 3: AI CHATBOT & STEP-BY-STEP ADMIN CONFIG
    # =========================================================================
    story.append(Paragraph("2. Setting Up the AI Support & Chat Checkout System", h1_style))
    story.append(Paragraph(
        "Our glassmorphic conversational chatbot Sparky 🐾 acts as a lead conversion booster. It answers FAQs "
        "regarding shipping speeds or material safety, suggests specific toys based on pet species, and takes direct "
        "checkout details in-chat, automatically firing the backend dropshipping API on success.",
        body_style
    ))

    story.append(Paragraph("Admin Customization Checklist:", h2_style))
    
    checklist_data = [
        ["Step", "System Description", "Action Required"],
        ["1", "Supplier Credentials", "Obtain JWT token from CJ Dropshipping Admin Center. Inject into next.config.ts."],
        ["2", "Payment Gateway Setup", "Set STRIPE_SECRET_KEY in production env to switch off sandbox mock payments."],
        ["3", "Sparky AI Personalization", "Modify prompt keywords and FAQ maps in /components/ui/chat-bot.tsx to match your store branding."],
        ["4", "Web Audio Feedback", "Enable / disable synthetic sound effects via the playChatChime oscillator triggers in chat-bot.tsx."],
        ["5", "Testing the Flow", "Open storefront, interact with Sparky, choose 'Order a toy in Chat!', complete steps, and watch terminal logs."]
    ]
    
    t = Table(checklist_data, colWidths=[40, 200, 264])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), primary_color),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
        ('FONTSIZE', (0,0), (-1,0), 9),
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('FONTNAME', (0,1), (-1,-1), 'Helvetica'),
        ('FONTSIZE', (0,1), (-1,-1), 8.5),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#e5e7eb")),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('BACKGROUND', (0,1), (-1,-1), colors.HexColor("#fafafa")),
    ]))
    
    story.append(t)
    story.append(Spacer(1, 20))
    story.append(Paragraph("3. Sideline Monitoring & Audit Routine (5 Min Daily)", h1_style))
    story.append(Paragraph(
        "While fulfillment is completely automated, standard administrative checks are recommended daily:<br/>"
        "• <b>Verify Stripe Receipts</b>: Ensure actual Stripe captures match dispatched supplier order costs.<br/>"
        "• <b>Check API Health Logs</b>: Audit Next.js server logs for any MOCK_SUPPLIER connectivity fallbacks.<br/>"
        "• <b>Sync Shipping Timers</b>: Cross-check tracking IDs issued by CJ Dropshipping with customer email systems.",
        body_style
    ))
    story.append(PageBreak())

    # =========================================================================
    # PAGE 4: SHOPIFY MCP SERVER & INTEGRATION
    # =========================================================================
    story.append(Paragraph("4. Shopify Model Context Protocol (MCP) Integration", h1_style))
    story.append(Paragraph(
        "To enable ultimate control of your store directly from the AI agent interface using the <b>agy CLI</b>, "
        "we have configured two specialized Shopify MCP servers inside your environment configuration file "
        "at <b>C:\\Users\\adhna\\.gemini\\antigravity-cli\\mcp_config.json</b>.",
        body_style
    ))

    story.append(Paragraph("Configured MCP Servers:", h2_style))
    story.append(Paragraph(
        "1. <b>Shopify Developer MCP (Official)</b>: Runs via <code>@shopify/dev-mcp</code>. Grants the agent "
        "direct access to official developer documentation, Liquid reference guidelines, GraphQL schema introspections, "
        "and best practices.<br/>"
        "2. <b>Shopify Store Operations MCP (Community)</b>: Runs via <code>@ajackus/shopify-mcp-server</code>. "
        "Connects to your live Shopify store backend (requires you to fill in <code>SHOPIFY_STORE_DOMAIN</code> and "
        "<code>SHOPIFY_ACCESS_TOKEN</code> in the config file). Grants the agent operational permissions to "
        "query, update, and manage inventory, product logs, and check outstanding order lists automatically.",
        body_style
    ))

    story.append(Spacer(1, 10))
    story.append(Paragraph("Generated mcp_config.json File structure:", h2_style))
    story.append(Paragraph(
        "JSON {<br/>"
        "&nbsp;&nbsp;\"mcpServers\": {<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;\"shopify-dev\": {<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;\"command\": \"npx\", \"args\": [\"-y\", \"@shopify/dev-mcp\"], \"env\": {}<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;},<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;\"shopify-store\": {<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;\"command\": \"npx\", \"args\": [\"-y\", \"@ajackus/shopify-mcp-server\"],<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;\"env\": {<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;\"SHOPIFY_STORE_DOMAIN\": \"your-store-domain.myshopify.com\",<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;\"SHOPIFY_ACCESS_TOKEN\": \"shpat_your_token\"<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;}<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;}<br/>"
        "&nbsp;&nbsp;}<br/>"
        "}",
        code_style
    ))
    
    # Build Document
    doc.build(story, canvasmaker=NumberedCanvas)
    print("[PDF Generator] SUCCESS! admin_setup_guide.pdf created in project directory.")

if __name__ == "__main__":
    build_pdf()
