import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Sparkles, Zap, Image, Palette } from 'lucide-react';

export default function HomePage() {
  return (
    <main className="container mx-auto px-4 py-12">
      {/* Hero Section */}
      <section className="text-center py-20 animate-slide-up">
        <div className="inline-block mb-4 px-4 py-2 glass rounded-full">
          <span className="text-sm text-accent font-medium">Powered by OnSpace AI</span>
        </div>
        <h1 className="text-6xl md:text-7xl font-bold mb-6 leading-tight">
          Create Stunning NFTs
          <br />
          <span className="text-gradient">with AI Magic</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
          Transform your ideas into unique digital art using cutting-edge AI image generation.
          Mint, collect, and showcase your creations.
        </p>
        <div className="flex gap-4 justify-center">
          <Link to="/generate">
            <Button size="lg" className="bg-gradient-web3 hover:opacity-90 transition-opacity text-lg px-8">
              <Sparkles className="w-5 h-5 mr-2" />
              Start Creating
            </Button>
          </Link>
          <Link to="/gallery">
            <Button size="lg" variant="outline" className="text-lg px-8">
              View Gallery
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="glass p-8 rounded-2xl hover:glass-strong transition-all group">
            <div className="w-14 h-14 bg-gradient-web3 rounded-xl flex items-center justify-center mb-4 group-hover:animate-float">
              <Image className="w-7 h-7 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-3">AI Generation</h3>
            <p className="text-muted-foreground">
              Use advanced AI to generate unique images from text prompts directly in the app.
            </p>
          </div>

          <div className="glass p-8 rounded-2xl hover:glass-strong transition-all group">
            <div className="w-14 h-14 bg-gradient-neon rounded-xl flex items-center justify-center mb-4 group-hover:animate-float">
              <Zap className="w-7 h-7 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-3">Instant Minting</h3>
            <p className="text-muted-foreground">
              Mint your AI-generated artwork as NFTs with just one click.
            </p>
          </div>

          <div className="glass p-8 rounded-2xl hover:glass-strong transition-all group">
            <div className="w-14 h-14 bg-gradient-cyber rounded-xl flex items-center justify-center mb-4 group-hover:animate-float">
              <Palette className="w-7 h-7 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-3">Your Collection</h3>
            <p className="text-muted-foreground">
              Build and showcase your personal gallery of unique digital artworks.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 text-center">
        <div className="glass-strong rounded-3xl p-12 max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold mb-4">
            Ready to Create Your First <span className="text-gradient-cyber">NFT</span>?
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of creators who are already using AI to bring their artistic visions to life.
          </p>
          <Link to="/generate">
            <Button size="lg" className="bg-gradient-cyber hover:opacity-90 transition-opacity text-lg px-12">
              Get Started Free
            </Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
