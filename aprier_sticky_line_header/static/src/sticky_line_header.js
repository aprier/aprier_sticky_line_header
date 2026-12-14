/** @odoo-module **/

import { useEffect } from "@odoo/owl";
import { patch } from "@web/core/utils/patch";
import { ListRenderer } from "@web/views/list/list_renderer";

/**
 * Document model -> line models whose one2many list gets a sticky header.
 * Other modules can add entries to this object to extend the behaviour.
 */
export const STICKY_LINE_HEADER_MODELS = {
    "sale.order": ["sale.order.line"],
    "account.move": ["account.move.line"],
    "purchase.order": ["purchase.order.line"],
};

export const STICKY_LINE_HEADER_CLASS = "o_sticky_line_header";
// Set while the table fits the width of the list. Then the list can drop its
// own horizontal scrolling and the header sticks with pure CSS (smoothest).
export const STICKY_LINE_HEADER_ACTIVE_CLASS = "o_sticky_line_header_active";

function getScrollParent(el) {
    let node = el && el.parentElement;
    while (node && node !== document.body) {
        const overflowY = getComputedStyle(node).overflowY;
        if ((overflowY === "auto" || overflowY === "scroll") && node.scrollHeight > node.clientHeight) {
            return node;
        }
        node = node.parentElement;
    }
    return null;
}

patch(ListRenderer.prototype, {
    setup() {
        super.setup(...arguments);
        if (!(this.isX2Many && this._isStickyLineHeaderList())) {
            return;
        }
        useEffect(
            (root) => {
                if (!root) {
                    return;
                }
                // Add the class on the element, not to `uniqueRendererClass`:
                // core uses that value as a CSS selector (the optional columns
                // dropdown is portalled into `.${uniqueRendererClass}`), and an
                // extra word there makes the selector match nothing, which
                // crashes with "invalid portal target".
                root.classList.add(STICKY_LINE_HEADER_CLASS);
                let frame = null;
                const getTable = () => root.querySelector(":scope > .o_list_table");
                const getThead = () => root.querySelector(":scope > .o_list_table > thead");

                // Wide tables keep their horizontal scrollbar, which stops CSS
                // sticky from working. For those, move the header down with a
                // transform so it follows the form's vertical scroll.
                const positionHeader = () => {
                    frame = null;
                    const table = getTable();
                    const thead = getThead();
                    if (!table || !thead) {
                        return;
                    }
                    const fits = table.offsetWidth <= root.clientWidth + 1;
                    root.classList.toggle(STICKY_LINE_HEADER_ACTIVE_CLASS, fits);
                    const isDesktop = window.matchMedia("(min-width: 768px)").matches;
                    const scroller = !fits && isDesktop && getScrollParent(root);
                    let offset = 0;
                    if (scroller) {
                        const viewTop = scroller.getBoundingClientRect().top;
                        const tableTop = table.getBoundingClientRect().top;
                        const maxOffset = table.offsetHeight - thead.offsetHeight;
                        offset = Math.max(0, Math.min(viewTop - tableTop, maxOffset));
                    }
                    thead.style.transform = offset > 0 ? `translateY(${offset}px)` : "";
                    thead.classList.toggle("o_sticky_line_header_moved", offset > 0);
                };
                const schedule = () => {
                    if (frame === null) {
                        frame = requestAnimationFrame(positionHeader);
                    }
                };

                const observer = new ResizeObserver(schedule);
                observer.observe(root);
                const table = getTable();
                if (table) {
                    observer.observe(table);
                }
                document.addEventListener("scroll", schedule, { capture: true, passive: true });
                positionHeader();
                return () => {
                    observer.disconnect();
                    document.removeEventListener("scroll", schedule, { capture: true });
                    if (frame !== null) {
                        cancelAnimationFrame(frame);
                    }
                };
            },
            () => [this.rootRef.el]
        );
    },

    _isStickyLineHeaderList() {
        const lineModel = this.props.list && this.props.list.resModel;
        const root = this.env.model && this.env.model.root;
        const parentModel = root && root.resModel;
        const lineModels = parentModel && STICKY_LINE_HEADER_MODELS[parentModel];
        return Boolean(lineModels && lineModels.includes(lineModel));
    },
});
