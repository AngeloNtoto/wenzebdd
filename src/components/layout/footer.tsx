import Link from "next/link"
import { Facebook, Instagram, Twitter, Mail, MapPin, Phone } from "lucide-react"
import siteContent from "@/data/site-content.json"
import Image from "next/image"
export function Footer() {
    const { footer } = siteContent

    return (
        <footer className="border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto px-4 py-12">
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
                    {/* Brand */}
                    <div className="space-y-1">
                        <Link href="/" className="flex gap-2">
                            <div className="relative h-12 w-auto aspect-[3]">
                                <Image
                                    src="/logo/logo_paner_orange.png"
                                    alt="Wenzebdd Logo"
                                    className="object-contain"
                                    fill
                                    sizes="(max-width: 768px) 120px, 150px"
                                />
                            </div>
                        </Link>
                        <p className="text-sm text-muted-foreground">
                            {footer.brand.description}
                        </p>
                        <div className="flex gap-4">
                            <a href={footer.contact.social.facebook} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                                <Facebook className="h-5 w-5" />
                                <span className="sr-only">Facebook</span>
                            </a>
                            <a href={footer.contact.social.instagram} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                                <Instagram className="h-5 w-5" />
                                <span className="sr-only">Instagram</span>
                            </a>
                            <a href={footer.contact.social.twitter} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                                <Twitter className="h-5 w-5" />
                                <span className="sr-only">Twitter</span>
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">{footer.navigation.title}</h3>
                        <ul className="space-y-2 text-sm">
                            {footer.navigation.links.map((link) => (
                                <li key={link.href}>
                                    <Link href={link.href} className="text-muted-foreground hover:text-primary transition-colors">
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">{footer.help.title}</h3>
                        <ul className="space-y-2 text-sm">
                            {footer.help.links.map((link) => (
                                <li key={link.href}>
                                    <Link href={link.href} className="text-muted-foreground hover:text-primary transition-colors">
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">{footer.contact.title}</h3>
                        <ul className="space-y-3 text-sm">
                            <li className="flex items-start gap-3 text-muted-foreground group">
                                <MapPin className="h-4 w-4 shrink-0 text-primary mt-0.5 group-hover:text-primary/80 transition-colors" />
                                <span>{footer.contact.address}</span>
                            </li>
                            <li className="flex items-center gap-3 text-muted-foreground group">
                                <Mail className="h-4 w-4 shrink-0 text-primary group-hover:text-primary/80 transition-colors" />
                                <a href={`mailto:${footer.contact.email}`} className="hover:text-primary transition-colors">
                                    {footer.contact.email}
                                </a>
                            </li>
                            <li className="flex items-center gap-3 text-muted-foreground group">
                                <Phone className="h-4 w-4 shrink-0 text-primary group-hover:text-primary/80 transition-colors" />
                                <a href={`tel:${footer.contact.phone}`} className="hover:text-primary transition-colors">
                                    {footer.contact.phone}
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="mt-12 border-t pt-8 text-center text-sm text-muted-foreground">
                    <p>{footer.copyright.replace("{year}", new Date().getFullYear().toString())}</p>
                </div>
            </div>
        </footer>
    )
}
