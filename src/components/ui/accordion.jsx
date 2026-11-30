import * as React from "react";
import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 *   <Accordion items={[{ value: "a", title: "Return policy", content: "..." }]} />
 */
function Accordion({ items = [], className, ...props }) {
  return (
    <AccordionPrimitive.Root className={cn("divide-y divide-border border-y border-border font-sans", className)} {...props}>
      {items.map((it) => (
        <AccordionPrimitive.Item key={it.value} value={it.value}>
          <AccordionPrimitive.Header className="m-0">
            <AccordionPrimitive.Trigger className="group flex w-full cursor-pointer items-center justify-between gap-4 border-0 bg-transparent py-4 text-left text-sm font-medium text-black outline-none hover:text-primary focus-visible:text-primary">
              {it.title}
              <ChevronDown className="size-4 shrink-0 transition-transform group-data-panel-open:rotate-180" />
            </AccordionPrimitive.Trigger>
          </AccordionPrimitive.Header>
          <AccordionPrimitive.Panel className="h-(--accordion-panel-height) overflow-hidden text-sm font-light text-black transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0">
            <div className="pb-4">{it.content}</div>
          </AccordionPrimitive.Panel>
        </AccordionPrimitive.Item>
      ))}
    </AccordionPrimitive.Root>
  );
}

export { Accordion };
