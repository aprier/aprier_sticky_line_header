# Odoo 17 – Sticky Line Header

Keeps the column header row of the line list visible while scrolling long documents:

- Sales orders / quotations: Order Lines
- Customer invoices, vendor bills, credit notes: Invoice Lines and Journal Items
- Purchase orders / RFQs: Products

Works with very wide line lists too (they keep their sideways scrollbar and the header still follows you down). Compatible with `aprier_web_chatter_position` in every chatter mode. Other lists are untouched. Desktop only (screens from Bootstrap `md` up); on phones Odoo shows lines as cards anyway.

## Install
1. Copy the `aprier_sticky_line_header` folder into your custom addons path (Odoo.sh: the repository root or your addons folder).
2. Update the Apps list, search "Sticky Line Header", install.

Only depends on `web`, so it installs fine even if Sales or Purchase is not installed.

## Adding more documents
Edit `STICKY_LINE_HEADER_MODELS` in `static/src/sticky_line_header.js`, e.g.
`"stock.picking": ["stock.move"]`.

## How it works
Odoo already marks list headers as `position: sticky`, but inside a form the line list sits in a
`.table-responsive` wrapper with `overflow-x: auto`, so the header sticks to a box that never scrolls.
The module flags the line lists of the documents above and removes that overflow so the header sticks
to the form's scrolling area instead.
