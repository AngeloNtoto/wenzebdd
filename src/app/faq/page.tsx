import { Metadata } from "next"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { MessageCircle, ShieldAlert, Store } from "lucide-react"
import siteContent from "@/data/site-content.json"

export const dynamic = 'force-static'

export const metadata: Metadata = {
    title: siteContent.faq.title,
    description: siteContent.faq.subtitle,
}

export default function FAQPage() {
    const { faq } = siteContent

    return (
        <div className="container mx-auto px-4 py-12 max-w-3xl">
            <div className="text-center mb-12 space-y-4">
                <h1 className="text-4xl font-bold tracking-tight">{faq.title}</h1>
                <p className="text-xl text-muted-foreground">
                    {faq.subtitle}
                </p>
            </div>

            <div className="space-y-8">
                {faq.sections.map((section, sectionIndex) => {
                    const Icon = sectionIndex === 0 ? ShieldAlert : sectionIndex === 1 ? MessageCircle : Store
                    return (
                        <div key={section.title} className="rounded-lg border bg-card p-6">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="p-3 rounded-full bg-primary/10 text-primary">
                                    <Icon className="h-6 w-6" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-semibold">{section.title}</h2>
                                    <p className="text-sm text-muted-foreground">{section.description}</p>
                                </div>
                            </div>
                            <Accordion type="single" collapsible className="w-full">
                                {section.items.map((item, itemIndex) => (
                                    <AccordionItem key={itemIndex} value={`item-${sectionIndex}-${itemIndex}`}>
                                        <AccordionTrigger>{item.question}</AccordionTrigger>
                                        <AccordionContent className="text-muted-foreground whitespace-pre-line">
                                            {item.answer}
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
