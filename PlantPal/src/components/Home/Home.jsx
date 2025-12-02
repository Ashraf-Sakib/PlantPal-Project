import React, { useEffect, useRef, useState } from 'react'
import { getLenis } from '../../lenisInit'
import useLenis from '../../hooks/useLenis'
import ScrollProgress from '../common/ScrollProgress'
import ScrubGallery from './ScrubGallery'
import heroPlant from '../../assets/hero-plant.svg'
import feat1 from '../../assets/feature-1.svg'
import feat2 from '../../assets/feature-2.svg'
import feat3 from '../../assets/feature-3.svg'

const Feature = ({ img, title, desc }) => (
  <div className="flex flex-col items-center text-center p-6 bg-white/60 rounded-xl shadow-md backdrop-blur-sm">
    <img src={img} alt="feature" className="h-24 w-24 mb-4" />
    <h3 className="text-xl font-semibold mb-2">{title}</h3>
    <p className="text-gray-600">{desc}</p>
  </div>
)

export default function Home() {
  const heroRef = useRef(null)
  const [visible, setVisible] = useState({})
  const { velocity = 0 } = useLenis()

  useEffect(() => {
    // IntersectionObserver for fade/slide animations
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible((v) => ({ ...v, [entry.target.id]: true }))
          }
        })
      },
      { threshold: 0.15 }
    )

    document.querySelectorAll('[data-anim]').forEach((el) => {
      observer.observe(el)
    })

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    // simple parallax on hero plant using Lenis scroll events
    const lenis = getLenis()
    if (!lenis) return

    const onScroll = ({ scroll = 0 } = {}) => {
      // move plant slightly based on scroll
      if (heroRef.current) {
        const y = Math.min(80, scroll * 0.04)
        heroRef.current.style.transform = `translateY(${y}px) scale(${1 + Math.min(0.06, velocity * 0.002)})`
      }
    }

    // Lenis uses an event emitter API
    if (lenis.on) lenis.on('scroll', onScroll)

    return () => {
      if (lenis.off) lenis.off('scroll', onScroll)
    }
  }, [velocity])

  const scrollToSection = (id) => {
    const lenis = getLenis()
    const el = document.getElementById(id)
    if (lenis && el) {
      lenis.scrollTo(el, { offset: 0 })
    } else if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white text-gray-800">
      <ScrollProgress />
      <section className="relative overflow-hidden pt-24 pb-16">
        <div className="container mx-auto px-6 lg:px-20 flex flex-col lg:flex-row items-center gap-12">
          <div data-anim id="hero-left" style={{ transition: 'all 700ms ease' }} className="w-full lg:w-1/2">
            <h1 className={`text-4xl lg:text-5xl font-extrabold leading-tight mb-4 transition-all duration-700 ${visible['hero-left'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
              Grow smarter with PlantPal
            </h1>
            <p className={`text-gray-700 mb-6 transition-all duration-700 ${visible['hero-left'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
              Track waterings, identify plants, and get personalized care reminders — all in one beautiful app.
            </p>
            <div className="flex gap-4">
              <button onClick={() => scrollToSection('features')} className="px-6 py-3 bg-emerald-600 text-white rounded-lg shadow hover:bg-emerald-700 transition">Explore</button>
              <a href="/dashboard" className="px-6 py-3 border border-emerald-600 text-emerald-600 rounded-lg">Go to Dashboard</a>
            </div>
          </div>

          <div className="w-full lg:w-1/2 relative flex justify-center items-center">
            <div ref={heroRef} className={`max-w-md`}>
              <img src={heroPlant} alt="plant" className="w-full drop-shadow-2xl" />
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-20">
        <div className="container mx-auto px-6 lg:px-20">
          <h2 className="text-3xl font-bold text-center mb-10">What PlantPal does</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div data-anim id="feat-1" className={`transition-all duration-700 ${visible['feat-1'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
              <Feature img={feat1} title="Smart Reminders" desc="Never forget to water — get tailored reminders per plant." />
            </div>
            <div data-anim id="feat-2" className={`transition-all duration-700 ${visible['feat-2'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
              <Feature img={feat2} title="Plant Library" desc="Browse an illustrated library to learn about each species." />
            </div>
            <div data-anim id="feat-3" className={`transition-all duration-700 ${visible['feat-3'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
              <Feature img={feat3} title="Insights & Tips" desc="Get watering and care suggestions based on your plants and climate." />
            </div>
          </div>
        </div>
      </section>

  <ScrubGallery />

      <section className="py-16 bg-emerald-50">
        <div className="container mx-auto px-6 lg:px-20 text-center">
          <h3 className="text-2xl font-semibold mb-4">Ready to get your hands (and plants) happy?</h3>
          <button onClick={() => window.location.href = '/register'} className="mt-2 px-8 py-3 bg-emerald-600 text-white rounded-lg">Create account — it’s free</button>
        </div>
      </section>

      <footer className="py-8 text-center text-sm text-gray-500">
        Made with care · PlantPal
      </footer>
    </div>
  )
}
