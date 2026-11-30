import * as React from "react";
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cn } from "@/lib/utils";

const Tabs = TabsPrimitive.Root;

function TabsList({ className, children, ...props }) {
  return (
    <TabsPrimitive.List className={cn("relative flex gap-6 overflow-x-auto border-b border-border font-sans", className)} {...props}>
      {children}
      <TabsPrimitive.Indicator className="absolute bottom-0 left-(--active-tab-left) h-0.5 w-(--active-tab-width) bg-primary transition-[left,width] duration-200" />
    </TabsPrimitive.List>
  );
}

function TabsTrigger({ className, ...props }) {
  return (
    <TabsPrimitive.Tab
      className={cn(
        "cursor-pointer border-0 bg-transparent px-0 pt-1 pb-3 text-sm font-medium whitespace-nowrap text-black/60 outline-none transition-colors hover:text-black focus-visible:text-black data-active:text-black",
        className
      )}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }) {
  return <TabsPrimitive.Panel className={cn("pt-4 font-sans text-sm text-black outline-none", className)} {...props} />;
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
