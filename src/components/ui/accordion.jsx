import * as React from "react";
import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 *   <Accordion items={[{ value: "a", title: "Return policy", content: "..." }]} />
 */
function Accordion({ items = [], className, triggerClassName, panelClassName, ...props }) {
  return (
    <AccordionPrimitive.Root className={cn("divide-y divide-border border-y border-border font-sans", className)} {...props}>
      {items.map((it) => (
        <AccordionPrimitive.Item key={it.value} value={it.value}>
          <AccordionPrimitive.Header className="m-0">
            <AccordionPrimitive.Trigger className={cn("group flex w-full cursor-pointer items-center justify-between gap-4 border-0 bg-transparent py-4 text-left text-sm font-semibold text-black outline-none hover:text-primary focus-visible:text-primary data-panel-open:text-primary", triggerClassName)}>
              {it.title}
              <ChevronDown className="size-4 shrink-0 transition-transform duration-200 group-data-panel-open:rotate-180" aria-hidden="true" />
            </AccordionPrimitive.Trigger>
          </AccordionPrimitive.Header>
          <AccordionPrimitive.Panel className={cn("h-(--accordion-panel-height) overflow-hidden text-sm leading-relaxed font-normal text-black transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0", panelClassName)}>
            <div className="pb-4">{it.content}</div>
          </AccordionPrimitive.Panel>
        </AccordionPrimitive.Item>
      ))}
    </AccordionPrimitive.Root>
  );
}

export { Accordion };
