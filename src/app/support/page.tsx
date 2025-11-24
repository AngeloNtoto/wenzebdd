import { Metadata } from "next"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Mail, MessageSquare, Phone } from "lucide-react"
import siteContent from "@/data/site-content.json"

export const dynamic = 'force-static'

export const metadata: Metadata = {
    title: siteContent.support.title,
    description: siteContent.support.subtitle,
}

export default function SupportPage() {
    const { support } = siteContent

    return (
        <div className="container mx-auto px-4 py-12 max-w-4xl">
            <div className="text-center mb-12 space-y-4">
                <h1 className="text-4xl font-bold tracking-tight">{support.title}</h1>
                <p className="text-xl text-muted-foreground">
                    {support.subtitle}
                </p>
            </div>

            <div className="grid gap-8 md:grid-cols-3 mb-12">
                {support.channels.map((channel, index) => {
                    const Icon = channel.type === 'email' ? Mail : channel.type === 'phone' ? Phone : MessageSquare
                    return (
                        <Card key={index} className="text-center">
                            <CardHeader>
                                <div className="mx-auto p-3 rounded-full bg-primary/10 text-primary w-fit mb-2">
                                    <Icon className="h-6 w-6" />
                                </div>
                                <CardTitle>{channel.title}</CardTitle>
                                <CardDescription>{channel.description}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {channel.type === 'chat' ? (
                                    <Button variant="link" className="p-0 h-auto">
                                        {channel.action}
                                    </Button>
                                ) : (
                                    <a
                                        href={channel.type === 'email' ? `mailto:${channel.action}` : `tel:${channel.action}`}
                                        className="text-primary hover:underline"
                                    >
                                        {channel.action}
                                    </a>
                                )}
                            </CardContent>
                        </Card>
                    )
                })}
            </div>

            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle>{support.form.title}</CardTitle>
                    <CardDescription>
                        {support.form.description}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form className="space-y-6">
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <label htmlFor="name" className="text-sm font-medium">{support.form.fields.name}</label>
                                <Input id="name" placeholder={support.form.fields.name} />
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="email" className="text-sm font-medium">{support.form.fields.email}</label>
                                <Input id="email" type="email" placeholder="votre@email.com" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="subject" className="text-sm font-medium">{support.form.fields.subject}</label>
                            <Input id="subject" placeholder={support.form.fields.subject} />
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="message" className="text-sm font-medium">{support.form.fields.message}</label>
                            <Textarea id="message" placeholder="Décrivez votre problème ou votre question..." className="min-h-[150px]" />
                        </div>
                        <Button type="submit" className="w-full">{support.form.submit}</Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
