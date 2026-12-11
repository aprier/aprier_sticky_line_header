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
// Set while the table fits the width of the list: only then can the list drop
// its own horizontal scrolling, which is what lets the header stick.
export const STICKY_LINE_HEADER_ACTIVE_CLASS = "o_sticky_line_header_active";

patch(ListRenderer.prototype, {
    setup() {
        super.setup(...arguments);
        if (!(this.isX2Many && this._isStickyLineHeaderList())) {
            return;
        }
        this.uniqueRendererClass = `${this.uniqueRendererClass} ${STICKY_LINE_HEADER_CLASS}`;
        useEffect(
            (root) => {
                if (!root) {
                    return;
                }
                const update = () => {
                    const table = root.querySelector(":scope > .o_list_table");
                    const fits = !table || table.offsetWidth <= root.clientWidth + 1;
                    root.classList.toggle(STICKY_LINE_HEADER_ACTIVE_CLASS, fits);
                };
                const observer = new ResizeObserver(update);
                observer.observe(root);
                const table = root.querySelector(":scope > .o_list_table");
                if (table) {
                    observer.observe(table);
                }
                update();
                return () => observer.disconnect();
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
