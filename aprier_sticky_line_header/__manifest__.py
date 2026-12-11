{
    "name": "Sticky Line Header",
    "summary": "Keep the column header of order and invoice lines visible while scrolling",
    "description": """
Keeps the column header row of the line list visible at the top of the screen
while you scroll through long documents:

* Sales orders / quotations (Order Lines)
* Customer invoices, vendor bills, credit notes (Invoice Lines and Journal Items)
* Purchase orders / RFQs (Products)

Only these line lists are affected. All other lists keep standard Odoo behaviour.
No dependency on sale, account or purchase: documents of apps that are not
installed are simply ignored.
""",
    "version": "17.0.1.1.0",
    "category": "Hidden/Tools",
    "license": "LGPL-3",
    "author": "Proteini.si",
    "depends": ["web"],
    "assets": {
        "web.assets_backend": [
            "aprier_sticky_line_header/static/src/sticky_line_header.js",
            "aprier_sticky_line_header/static/src/sticky_line_header.scss",
        ],
    },
    "installable": True,
    "application": False,
}
