import { Metadata } from "next"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, ShoppingBag, MessageCircle, MapPin, Search } from "lucide-react"
import siteContent from "@/data/site-content.json"

export const dynamic = 'force-static'

export const metadata: Metadata = {
    title: siteContent.about.title,
    description: siteContent.about.subtitle,
}

export default function AboutPage() {
    const { about } = siteContent

    return (
        <div className="container mx-auto px-4 py-12 max-w-4xl">
            <div className="text-center mb-12 space-y-4">
                <h1 className="text-4xl font-bold tracking-tight">{about.title}</h1>
                <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                    {about.subtitle}
                </p>
            </div>

            <div className="space-y-12">
                {/* Concept */}
                <section className="prose prose-lg dark:prose-invert max-w-none">
                    <p className="lead text-center text-2xl font-medium text-primary mb-8">
                        "{about.concept.quote}"
                    </p>
                    <div className="grid md:grid-cols-2 gap-8 items-center">
                        <div>
                            <p>
                                <strong>Wenzebdd</strong> {about.concept.description.replace("Wenzebdd ", "")}
                            </p>
                            <ul className="mt-4 space-y-2 list-none pl-0">
                                <li className="flex items-center gap-2">
                                    <Search className="h-5 w-5 text-primary" />
                                    <span>{about.concept.points[0]}</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <MessageCircle className="h-5 w-5 text-primary" />
                                    <span>{about.concept.points[1]}</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <MapPin className="h-5 w-5 text-primary" />
                                    <span>{about.concept.points[2]}</span>
                                </li>
                            </ul>
                        </div>
                        <div className="bg-muted rounded-xl p-8 flex items-center justify-center">
                            <img src="/logo/logo_avec_nom.png" alt="Wenzebdd Concept" className="max-w-full h-auto" />
                        </div>
                    </div>
                </section>

                {/* Roles */}
                <section>
                    <h2 className="text-2xl font-bold mb-6 text-center">{about.roles.title}</h2>
                    <div className="grid md:grid-cols-3 gap-6">
                        {about.roles.items.map((role, index) => {
                            const Icon = index === 0 ? ShoppingBag : index === 1 ? Search : Users
                            return (
                                <Card key={role.title}>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Icon className="h-5 w-5 text-primary" />
                                            {role.title}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-muted-foreground">
                                            {role.description}
                                        </p>
                                    </CardContent>
                                </Card>
                            )
                        })}
                    </div>
                </section>

                {/* Features */}
                <section className="bg-muted/30 rounded-2xl p-8 md:p-12">
                    <h2 className="text-2xl font-bold mb-8 text-center">{about.features.title}</h2>
                    <div className="grid md:grid-cols-2 gap-12">
                        <div>
                            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                                <Search className="h-6 w-6 text-primary" />
                                {about.features.buyer.title}
                            </h3>
                            <ul className="space-y-3">
                                {about.features.buyer.items.map((item, index) => (
                                    <li key={index} className="flex items-start gap-2">
                                        <span className="h-1.5 w-1.5 rounded-full bg-primary mt-2 shrink-0" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                                <ShoppingBag className="h-6 w-6 text-primary" />
                                {about.features.seller.title}
                            </h3>
                            <ul className="space-y-3">
                                {about.features.seller.items.map((item, index) => (
                                    <li key={index} className="flex items-start gap-2">
                                        <span className="h-1.5 w-1.5 rounded-full bg-primary mt-2 shrink-0" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    )
}
