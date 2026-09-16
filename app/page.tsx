import Link from 'next/link'

export default function Home() {
  return (
    <main>
      <section className="pt-[50px] lg:pt-[76px] pb-[42px]">
        <div className="w-[min(1160px,calc(100%-36px))] mx-auto grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-12 items-center">
          <div>
            <div className="font-black text-green uppercase tracking-[0.12em] text-xs">Environmental education · Storytelling · Africa</div>
            <h1 className="text-[clamp(48px,7vw,82px)] leading-[0.98] tracking-[-0.055em] mt-4 mb-6 max-w-[780px] font-bold">
              Big ideas. Told through stories.
            </h1>
            <p className="text-[19px] text-muted max-w-[610px]">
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
          <div className="min-h-[350px] lg:min-h-[470px] rounded-[34px] bg-gradient-to-br from-[#d9ead9] to-[#f4d78d] relative overflow-hidden p-6 flex items-end">
            <div className="absolute w-[270px] h-[270px] -right-[70px] -top-[60px] bg-white/40 rounded-full" />
            <div className="absolute w-[180px] h-[180px] -left-[50px] bottom-[70px] bg-white/40 rounded-full" />
            
            <div className="relative z-10 bg-white rounded-[22px] p-5 w-[min(390px,100%)] shadow-[0_18px_50px_rgba(20,59,50,0.14)]">
              <div className="w-[54px] h-[54px] rounded-full grid place-items-center bg-green text-white mb-5">▶</div>
              <div className="text-xs font-black text-green uppercase tracking-[0.08em]">Featured story</div>
              <h2 className="text-[22px] font-bold my-1">Welcome to TerraLearn</h2>
              <p className="text-muted mb-4">Start with our introduction and discover what TerraLearn is building.</p>
              <Link href="#featured" className="inline-flex px-5 py-3.5 rounded-full font-extrabold bg-green text-white">
                Watch introduction
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="featured" className="py-[58px] lg:py-[82px]">
        <div className="w-[min(1160px,calc(100%-36px))] mx-auto">
          <div className="flex flex-col lg:flex-row justify-between gap-5 lg:items-end mb-7">
            <h2 className="text-[clamp(32px,4vw,52px)] leading-none tracking-[-0.04em] m-0 font-bold">Start with a story.</h2>
            <p className="max-w-[520px] text-muted">Our first introduction video is the beginning of a growing library of environmental and developmental stories.</p>
          </div>
          <div className="bg-card border border-line rounded-[var(--radius-tl)] p-[22px]">
            <div className="aspect-[16/10] rounded-2xl bg-[#dceadf] mb-[18px] grid place-items-center font-black text-green">INTRODUCTION VIDEO</div>
            <h3 className="my-2 text-[22px] font-bold">Welcome to TerraLearn</h3>
            <p className="text-muted">Captions and transcript will accompany published video content for accessibility and search.</p>
          </div>
        </div>
      </section>

      <section id="explore" className="py-[58px] lg:py-[82px]">
        <div className="w-[min(1160px,calc(100%-36px))] mx-auto">
          <div className="flex flex-col lg:flex-row justify-between gap-5 lg:items-end mb-7">
            <h2 className="text-[clamp(32px,4vw,52px)] leading-none tracking-[-0.04em] m-0 font-bold">Explore.</h2>
            <p className="max-w-[520px] text-muted">Discover short, visual stories designed to make important ideas easier to understand.</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-[18px]">
            <article className="bg-card border border-line rounded-[var(--radius-tl)] p-[22px]">
              <div className="aspect-[16/10] rounded-2xl bg-[#dceadf] mb-[18px] grid place-items-center font-black text-green">ENVIRONMENT</div>
              <span className="text-xs font-black text-green uppercase tracking-[0.08em]">Story · 5–17</span>
              <h3 className="my-2 text-[22px] font-bold">The world around us</h3>
              <p className="text-muted">Content category placeholder for the first published stories.</p>
            </article>
            <article className="bg-card border border-line rounded-[var(--radius-tl)] p-[22px]">
              <div className="aspect-[16/10] rounded-2xl bg-[#dceadf] mb-[18px] grid place-items-center font-black text-green">DEVELOPMENT</div>
              <span className="text-xs font-black text-green uppercase tracking-[0.08em]">Story · 5–17</span>
              <h3 className="my-2 text-[22px] font-bold">People & progress</h3>
              <p className="text-muted">A future category for development-focused storytelling.</p>
            </article>
            <article className="bg-card border border-line rounded-[var(--radius-tl)] p-[22px]">
              <div className="aspect-[16/10] rounded-2xl bg-[#dceadf] mb-[18px] grid place-items-center font-black text-green">COMING SOON</div>
              <span className="text-xs font-black text-green uppercase tracking-[0.08em]">New stories weekly</span>
              <h3 className="my-2 text-[22px] font-bold">More stories are coming</h3>
              <p className="text-muted">The library grows as TerraLearn publishes new work.</p>
            </article>
          </div>
        </div>
      </section>

      <section id="courses" className="py-[58px] lg:py-[82px]">
        <div className="w-[min(1160px,calc(100%-36px))] mx-auto">
          <div className="bg-ink text-white rounded-[30px] p-[42px]">
            <div className="font-black text-green uppercase tracking-[0.12em] text-xs">Learning is coming</div>
            <h2 className="text-[clamp(32px,4vw,52px)] leading-none tracking-[-0.04em] my-4 font-bold">Courses will go live soon.</h2>
            <p className="text-[#d5e5de] mb-6 max-w-[800px]">TerraLearn is preparing future programs for young people and partner organizations. Join the waitlist to hear when enrollment opens.</p>
            <form className="max-w-md">
              <input type="email" aria-label="Email address" placeholder="Your email address" required className="w-full p-[15px_16px] border border-[#cbd9d0] rounded-[13px] my-2.5 text-ink outline-none" />
              <button type="submit" className="inline-flex px-5 py-3.5 rounded-full font-extrabold bg-accent text-ink mt-2">
                Join the waitlist
              </button>
            </form>
          </div>
        </div>
      </section>

      <section id="about" className="py-[58px] lg:py-[82px]">
        <div className="w-[min(1160px,calc(100%-36px))] mx-auto">
          <div className="flex flex-col lg:flex-row justify-between gap-5 lg:items-end mb-7">
            <h2 className="text-[clamp(32px,4vw,52px)] leading-none tracking-[-0.04em] m-0 font-bold">Why TerraLearn?</h2>
            <p className="max-w-[520px] text-muted">We believe environmental and developmental education becomes more meaningful when young people can see themselves, their communities and their future in the story.</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-[18px]">
            <div className="bg-card border border-line rounded-[var(--radius-tl)] p-[22px]">
              <span className="text-xs font-black text-green uppercase tracking-[0.08em]">01</span>
              <h3 className="my-2 text-[22px] font-bold">Storytelling</h3>
              <p className="text-muted">Complex ideas become memorable when they are connected to stories.</p>
            </div>
            <div className="bg-card border border-line rounded-[var(--radius-tl)] p-[22px]">
              <span className="text-xs font-black text-green uppercase tracking-[0.08em]">02</span>
              <h3 className="my-2 text-[22px] font-bold">African context</h3>
              <p className="text-muted">Learning should reflect the places and realities young people know.</p>
            </div>
            <div className="bg-card border border-line rounded-[var(--radius-tl)] p-[22px]">
              <span className="text-xs font-black text-green uppercase tracking-[0.08em]">03</span>
              <h3 className="my-2 text-[22px] font-bold">Action</h3>
              <p className="text-muted">Knowledge should help young people understand and participate in change.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="partners" className="py-[58px] lg:py-[82px]">
        <div className="w-[min(1160px,calc(100%-36px))] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-[22px]">
          <div className="bg-soft text-ink rounded-[30px] p-[42px]">
            <div className="font-black text-green uppercase tracking-[0.12em] text-xs">For schools & organizations</div>
            <h2 className="text-[clamp(32px,4vw,52px)] leading-none tracking-[-0.04em] my-4 font-bold">Bring TerraLearn into your community.</h2>
            <p className="text-muted mb-6">Schools, libraries, NGOs and public institutions can connect with TerraLearn as programs develop.</p>
            <a href="mailto:hello@terralearn.org" className="inline-flex px-5 py-3.5 rounded-full font-extrabold bg-green text-white">
              Start a conversation
            </a>
          </div>
          <div className="bg-ink text-white rounded-[30px] p-[42px]">
            <h2 className="text-[clamp(32px,4vw,52px)] leading-none tracking-[-0.04em] mb-4 font-bold mt-0">Built for young minds. Ready for partners.</h2>
            <p className="text-[#d5e5de]">TerraLearn is starting in Nigeria with an ambition to grow across Africa.</p>
          </div>
        </div>
      </section>

      <section id="community" className="py-[58px] lg:py-[82px]">
        <div className="w-[min(1160px,calc(100%-36px))] mx-auto">
          <div className="flex flex-col lg:flex-row justify-between gap-5 lg:items-end mb-7">
            <h2 className="text-[clamp(32px,4vw,52px)] leading-none tracking-[-0.04em] m-0 font-bold">Stay connected.</h2>
            <p className="max-w-[520px] text-muted">Get updates about new stories, future programs and opportunities to get involved.</p>
          </div>
          <div className="bg-card border border-line rounded-[var(--radius-tl)] p-[22px]">
            <form className="flex flex-col sm:flex-row gap-3 max-w-lg">
              <input type="email" aria-label="Email address" placeholder="Email address" required className="flex-1 p-[15px_16px] border border-[#cbd9d0] rounded-[13px] text-ink outline-none" />
              <button type="submit" className="inline-flex px-5 py-3.5 rounded-full font-extrabold bg-green text-white justify-center items-center">
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  )
}
