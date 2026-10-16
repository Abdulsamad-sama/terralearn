import Link from 'next/link';
import Image from 'next/image';
import { getFeaturedContent, getPublishedContent } from '@/lib/repositories/content.repository';
import { SectionHeader } from '@/components/section-header';
import { ContentCard } from '@/components/content-card';
import { WaitlistForm } from '@/components/waitlist-form';
import { NewsletterForm } from '@/components/newsletter-form';
import { getActiveAnnouncements } from '@/lib/repositories/payload-program.repository';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button-variants';
import { cn } from '@/lib/cn';
import { PageSectionRenderer } from '@/components/blocks/page-section-renderer';
import { getPublishedHome } from '@/lib/repositories/payload-page.repository';

export const revalidate = 300;
export default async function Home() {
  const home = await getPublishedHome();
  if (home?.sections?.length) {
    return <PageSectionRenderer sections={home.sections} fallbackTitle="TerraLearn" />;
  }

  const featuredContentList = await getFeaturedContent();
  const featuredContent = featuredContentList[0] || null;
  
  const latestContentList = await getPublishedContent();
  const latestContent = latestContentList.slice(0, 3); // Get up to 3 latest

  const announcements = await getActiveAnnouncements();

  return (
    <main>
      <section className="pt-12.5 lg:pt-19 pb-10.5">
        <div className="w-[min(1160px,calc(100%-36px))] mx-auto grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-12 items-center">
          <div>
            <div className="font-black text-green uppercase tracking-[0.12em] text-xs">Environmental education · Storytelling · Africa</div>
            <h1 className="text-[clamp(48px,7vw,82px)] leading-[0.98] tracking-[-0.055em] mt-4 mb-6 max-w-195 font-bold">
              Big ideas. Told through stories.
            </h1>
            <p className="text-[19px] text-muted max-w-152.5">
              TerraLearn makes environmental and developmental education engaging, accessible and relevant to young people through powerful stories and media.
            </p>
            <div className="flex gap-3 flex-wrap mt-7">
              <Link href="#explore" className="inline-flex px-5 py-3.5 rounded-full font-extrabold bg-green text-white">
                Explore stories
              </Link>
              <Link href="#courses" className="inline-flex px-5 py-3.5 rounded-full font-extrabold border border-line bg-white text-ink">
                Courses coming soon
              </Link>
            </div>
          </div>
          <div className="min-h-87.5 lg:min-h-117.5 rounded-[34px] bg-linear-to-br from-[#d9ead9] to-[#f4d78d] relative overflow-hidden p-6 flex items-end">
            <div className="absolute w-67.5 h-67.5 -right-17.5 -top-15 bg-white/40 rounded-full" />
            <div className="absolute w-45 h-45 -left-12.5 bottom-17.5 bg-white/40 rounded-full" />
            
            {featuredContent ? (
              <div className="relative z-10 bg-white rounded-[22px] p-5 w-[min(390px,100%)] shadow-[0_18px_50px_rgba(20,59,50,0.14)]">
                <div className="w-13.5 h-13.5 rounded-full grid place-items-center bg-green text-white mb-5">▶</div>
                <div className="text-xs font-black text-green uppercase tracking-[0.08em]">Featured story</div>
                <h2 className="text-[22px] font-bold my-1 line-clamp-1">{featuredContent.title}</h2>
                <p className="text-muted mb-4 line-clamp-2">{featuredContent.description || 'Watch our latest featured content.'}</p>
                <Link href={`/explore/${featuredContent.slug}`} className="inline-flex px-5 py-3.5 rounded-full font-extrabold bg-green text-white">
                  Watch now
                </Link>
              </div>
            ) : (
              <div className="relative z-10 bg-white rounded-[22px] p-5 w-[min(390px,100%)] shadow-[0_18px_50px_rgba(20,59,50,0.14)]">
                <div className="w-13.5 h-13.5 rounded-full grid place-items-center bg-green text-white mb-5">▶</div>
                <div className="text-xs font-black text-green uppercase tracking-[0.08em]">Featured story</div>
                <h2 className="text-[22px] font-bold my-1">Welcome to TerraLearn</h2>
                <p className="text-muted mb-4">Start with our introduction and discover what TerraLearn is building.</p>
                <Link href="#featured" className="inline-flex px-5 py-3.5 rounded-full font-extrabold bg-green text-white">
                  Watch introduction
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {featuredContentList.length > 0 && (
        <section id="featured" className="py-14.5 lg:py-20.5 bg-paper">
          <div className="w-[min(1160px,calc(100%-36px))] mx-auto">
            <SectionHeader
              title="Featured Stories"
              description="Our featured content is the perfect beginning to our growing library of environmental and developmental stories."
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4.5">
              {featuredContentList.slice(0, 4).map(content => (
                <ContentCard key={content.id} content={content} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="explore" className="py-14.5 lg:py-20.5">
        <div className="w-[min(1160px,calc(100%-36px))] mx-auto">
          <SectionHeader
            title="Explore."
            description="Discover short, visual stories designed to make important ideas easier to understand."
            action={{ label: 'View all', href: '/explore' }}
          />
          
          {latestContent.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4.5">
              {latestContent.map(content => (
                <ContentCard key={content.id} content={content} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4.5">
              <article className="bg-card border border-line rounded-(--radius-tl) p-5.5">
                <div className="aspect-16/10 rounded-2xl bg-[#dceadf] mb-4.5 grid place-items-center font-black text-green">ENVIRONMENT</div>
                <span className="text-xs font-black text-green uppercase tracking-[0.08em]">Story · 5–17</span>
                <h3 className="my-2 text-[22px] font-bold">The world around us</h3>
                <p className="text-muted">Content category placeholder for the first published stories.</p>
              </article>
              <article className="bg-card border border-line rounded-(--radius-tl) p-5.5">
                <div className="aspect-16/10 rounded-2xl bg-[#dceadf] mb-4.5 grid place-items-center font-black text-green">DEVELOPMENT</div>
                <span className="text-xs font-black text-green uppercase tracking-[0.08em]">Story · 5–17</span>
                <h3 className="my-2 text-[22px] font-bold">People & progress</h3>
                <p className="text-muted">A future category for development-focused storytelling.</p>
              </article>
              <article className="bg-card border border-line rounded-(--radius-tl) p-5.5">
                <div className="aspect-16/10 rounded-2xl bg-[#dceadf] mb-4.5 grid place-items-center font-black text-green">COMING SOON</div>
                <span className="text-xs font-black text-green uppercase tracking-[0.08em]">New stories weekly</span>
                <h3 className="my-2 text-[22px] font-bold">More stories are coming</h3>
                <p className="text-muted">The library grows as TerraLearn publishes new work.</p>
              </article>
            </div>
          )}
        </div>
      </section>

      <section id="courses" className="py-14.5 lg:py-20.5">
        <div className="w-[min(1160px,calc(100%-36px))] mx-auto">
          <div className="bg-ink text-white rounded-[30px] p-10.5">
            <div className="font-black text-green uppercase tracking-[0.12em] text-xs">Learning is coming</div>
            <h2 className="text-[clamp(32px,4vw,52px)] leading-none tracking-[-0.04em] my-4 font-bold">Courses will go live soon.</h2>
            <p className="text-[#d5e5de] mb-6 max-w-200">TerraLearn is preparing future programs for young people and partner organizations. Join the waitlist to hear when enrollment opens.</p>
            <div className="mt-8">
              <WaitlistForm />
            </div>
          </div>
        </div>
      </section>

      {/* Announcements strip */}
      {announcements.length > 0 && (
        <section id="announcements" className="py-14.5 lg:py-20.5">
          <div className="w-[min(1160px,calc(100%-36px))] mx-auto">
            <SectionHeader
              title="Announcements."
              description="The latest from TerraLearn — events, campaigns, and news."
              action={{ label: 'View all', href: '/courses' }}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4.5">
              {announcements.map((item) => (
                <Card key={item.id} className="h-full">
                  {item.flyer && typeof item.flyer === "object" && item.flyer.url && (
                    <div className="relative aspect-video bg-paper">
                      <Image
                        src={item.flyer.url}
                        alt={item.flyer.altText ?? item.title}
                        fill
                        className="object-cover"
                        sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw"
                      />
                    </div>
                  )}
                  <CardContent className="flex flex-1 flex-col">
                    <Badge variant="secondary" className="mb-2 self-start">
                      {item.launchText ?? 'Announcement'}
                    </Badge>
                    <h3 className="text-[20px] font-bold leading-snug mb-2">{item.title}</h3>
                    {item.description && (
                      <p className="text-muted text-sm mb-4 line-clamp-3">{item.description}</p>
                    )}
                    {item.ctaUrl && item.ctaLabel && (
                      <a
                        href={item.ctaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(buttonVariants({ variant: "link", size: "sm" }), "mt-auto self-start")}
                      >
                        {item.ctaLabel} →
                      </a>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="about" className="py-14.5 lg:py-20.5">
        <div className="w-[min(1160px,calc(100%-36px))] mx-auto">
          <SectionHeader
            title="Why TerraLearn?"
            description="We believe environmental and developmental education becomes more meaningful when young people can see themselves, their communities and their future in the story."
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4.5">
            <div className="bg-card border border-line rounded-(--radius-tl) p-5.5">
              <span className="text-xs font-black text-green uppercase tracking-[0.08em]">01</span>
              <h3 className="my-2 text-[22px] font-bold">Storytelling</h3>
              <p className="text-muted">Complex ideas become memorable when they are connected to stories.</p>
            </div>
            <div className="bg-card border border-line rounded-(--radius-tl) p-5.5">
              <span className="text-xs font-black text-green uppercase tracking-[0.08em]">02</span>
              <h3 className="my-2 text-[22px] font-bold">African context</h3>
              <p className="text-muted">Learning should reflect the places and realities young people know.</p>
            </div>
            <div className="bg-card border border-line rounded-(--radius-tl) p-5.5">
              <span className="text-xs font-black text-green uppercase tracking-[0.08em]">03</span>
              <h3 className="my-2 text-[22px] font-bold">Action</h3>
              <p className="text-muted">Knowledge should help young people understand and participate in change.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="partners" className="py-14.5 lg:py-20.5">
        <div className="w-[min(1160px,calc(100%-36px))] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-5.5">
          <div className="bg-soft text-ink rounded-[30px] p-10.5">
            <div className="font-black text-green uppercase tracking-[0.12em] text-xs">For schools & organizations</div>
            <h2 className="text-[clamp(32px,4vw,52px)] leading-none tracking-[-0.04em] my-4 font-bold">Bring TerraLearn into your community.</h2>
            <p className="text-muted mb-6">Schools, libraries, NGOs and public institutions can connect with TerraLearn as programs develop.</p>
            <a href="mailto:hello@terralearn.org" className="inline-flex px-5 py-3.5 rounded-full font-extrabold bg-green text-white">
              Start a conversation
            </a>
          </div>
          <div className="bg-ink text-white rounded-[30px] p-10.5">
            <h2 className="text-[clamp(32px,4vw,52px)] leading-none tracking-[-0.04em] mb-4 font-bold mt-0">Built for young minds. Ready for partners.</h2>
            <p className="text-[#d5e5de]">TerraLearn is starting in Nigeria with an ambition to grow across Africa.</p>
          </div>
        </div>
      </section>

      <section id="community" className="py-14.5 lg:py-20.5">
        <div className="w-[min(1160px,calc(100%-36px))] mx-auto">
          <SectionHeader
            title="Stay connected."
            description="Get updates about new stories, future programs and opportunities to get involved."
          />
          <div className="bg-card border border-line rounded-(--radius-tl) p-5.5">
            <NewsletterForm source="homepage_footer" />
          </div>
        </div>
      </section>
    </main>
  );
}
