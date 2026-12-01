import { AboutFooter } from './components/AboutFooter.tsx'
import { CustomCursor } from './components/CustomCursor.tsx'
import { DisciplineMarquee } from './components/DisciplineMarquee.tsx'
import { Header } from './components/Header.tsx'
import { Hero } from './components/Hero.tsx'
import { LightboxModal } from './components/LightboxModal.tsx'
import { BrandViSection } from './components/sections/BrandViSection.tsx'
import { EcommerceGridSection } from './components/sections/EcommerceGridSection.tsx'
import { PosterGridSection } from './components/sections/PosterGridSection.tsx'
import { SpatialStackSection } from './components/sections/SpatialStackSection.tsx'
import { SpotlightSection } from './components/sections/SpotlightSection.tsx'
import { LightboxProvider } from './context/LightboxContext.tsx'
import { SmoothScrollProvider } from './context/SmoothScrollContext.tsx'
import { WebGLLayer } from './webgl/WebGLLayer.tsx'

export default function App() {
  return (
    <SmoothScrollProvider>
      <LightboxProvider>
        {/* Single fixed WebGL 3D Hero stage & media layer (z-0) */}
        <div
          id="webgl-root"
          className="pointer-events-none fixed inset-0 z-0"
          aria-hidden="true"
        />
        <WebGLLayer />

        <Header />

        <main className="relative z-10">
          <Hero />
          <DisciplineMarquee />
          <BrandViSection />
          <PosterGridSection />
          <SpatialStackSection />
          <EcommerceGridSection />
          <SpotlightSection categoryId="interior" />
          <AboutFooter />
        </main>

        <LightboxModal />
        <CustomCursor />
      </LightboxProvider>
    </SmoothScrollProvider>
  )
}
