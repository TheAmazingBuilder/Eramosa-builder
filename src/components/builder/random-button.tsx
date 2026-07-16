'use client'

import * as React from 'react'
import { Dice5, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useBuilder } from '@/lib/builder/builder-store'
import { generateRandomState } from '@/lib/builder/random-generator'
import { toast } from 'sonner'

export function RandomButton() {
  const loadPreset = useBuilder((s) => s.loadPreset)
  const username = useBuilder((s) => s.username)
  const unlockAchievement = useBuilder((s) => s.unlockAchievement)

  const handleRandom = () => {
    const randomState = generateRandomState()
    loadPreset(randomState)
    unlockAchievement('randomizer')
    const moodNames: Record<string, string> = {
      studio: 'Studio', cozy: 'Cozy', cyberpunk: 'Cyberpunk',
      ocean: 'Ocean', sunset: 'Sunset', forest: 'Forest', candy: 'Candy',
    }
    toast.success(`🎲 Surprise! Applied the ${moodNames[randomState.mood || 'studio']} mood`, {
      description: 'Random tech, socials, addons, and bio generated',
    })
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleRandom}
      className="h-8 w-8"
      title="Generate a random README configuration"
    >
      <Dice5 className="h-3.5 w-3.5" />
    </Button>
  )
}
