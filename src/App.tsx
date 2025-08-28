import React, { useRef, useEffect, useState, useCallback } from 'react'
import './App.css'

// Level system
type Level = 1 | 2 | 3
const LEVELS = {
  1: 'Wave Builder',
  2: 'Wave Detective',
  3: 'Algorithm Deep Dive'
} as const

// Wave presets for Level 2
const WAVE_PRESETS = {
  square: {
    name: 'Square Wave',
    circles: [
      { frequency: 1, amplitude: 40, color: '#0ff' },
      { frequency: 3, amplitude: 13, color: '#f0f' },
      { frequency: 5, amplitude: 8, color: '#ff0' }
    ]
  },
  sawtooth: {
    name: 'Sawtooth Wave',
    circles: [
      { frequency: 1, amplitude: 30, color: '#0ff' },
      { frequency: 2, amplitude: 15, color: '#f0f' },
      { frequency: 3, amplitude: 10, color: '#ff0' }
    ]
  },
  chord: {
    name: 'Musical Chord',
    circles: [
      { frequency: 1, amplitude: 25, color: '#0ff' },    // Fundamental
      { frequency: 1.25, amplitude: 20, color: '#f0f' }, // Major third
      { frequency: 1.5, amplitude: 15, color: '#ff0' }   // Perfect fifth
    ]
  }
}

// Simple FFT implementation for educational purposes
const simpleFFT = (samples: number[]): { frequency: number, amplitude: number }[] => {
  const N = samples.length
  const results: { frequency: number, amplitude: number }[] = []
  
  // Test frequencies from 0.5 to 5 Hz
  for (let freq = 0.5; freq <= 5; freq += 0.5) {
    let realSum = 0
    let imagSum = 0
    
    for (let n = 0; n < N; n++) {
      const angle = -2 * Math.PI * freq * n / N
      realSum += samples[n] * Math.cos(angle)
      imagSum += samples[n] * Math.sin(angle)
    }
    
    const amplitude = Math.sqrt(realSum * realSum + imagSum * imagSum) / N * 2
    if (amplitude > 2) { // Threshold to filter noise
      results.push({ frequency: freq, amplitude: amplitude * 0.8 }) // Scale for display
    }
  }
  
  return results.sort((a, b) => b.amplitude - a.amplitude).slice(0, 3)
}

// Level 1: Multi-circle visualization
const SpinningCircleVisualization: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number | undefined>(undefined)
  const [circles, setCircles] = useState([
    { id: 1, frequency: 1, amplitude: 40, color: '#0ff' },
    { id: 2, frequency: 2, amplitude: 20, color: '#f0f' }
  ])

  const draw = useCallback((time: number) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const centerX = width * 0.25
    const centerY = height / 2

    // Clear canvas
    ctx.fillStyle = '#0a0a0a'
    ctx.fillRect(0, 0, width, height)

    let combinedY = 0

    // Draw each spinning circle
    circles.forEach((circle, index) => {
      const angle = (time * 0.001 * circle.frequency * 2 * Math.PI) % (2 * Math.PI)
      const circleX = centerX + circle.amplitude * Math.cos(angle)
      const circleY = centerY + circle.amplitude * Math.sin(angle) + index * 120 - 60

      // Draw circle track
      ctx.strokeStyle = circle.color + '40'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(centerX, centerY + index * 120 - 60, circle.amplitude, 0, 2 * Math.PI)
      ctx.stroke()

      // Draw spinning dot
      ctx.fillStyle = circle.color
      ctx.beginPath()
      ctx.arc(circleX, circleY, 6, 0, 2 * Math.PI)
      ctx.fill()

      // Individual wave contribution
      ctx.strokeStyle = circle.color + '80'
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let x = 0; x < width - centerX * 2; x++) {
        const waveX = centerX * 2 + x
        const waveY = centerY + circle.amplitude * Math.sin((x * 0.01 * circle.frequency) + angle) + index * 120 - 60
        if (x === 0) {
          ctx.moveTo(waveX, waveY)
        } else {
          ctx.lineTo(waveX, waveY)
        }
      }
      ctx.stroke()

      // Add to combined signal
      combinedY += circle.amplitude * Math.sin(angle)
    })

    // Draw combined wave (sum of all)
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 4
    ctx.beginPath()
    for (let x = 0; x < width - centerX * 2; x++) {
      const waveX = centerX * 2 + x
      let waveY = centerY
      
      circles.forEach(circle => {
        const angle = (x * 0.01 * circle.frequency) + (time * 0.001 * circle.frequency * 2 * Math.PI)
        waveY += circle.amplitude * Math.sin(angle)
      })
      
      if (x === 0) {
        ctx.moveTo(waveX, waveY)
      } else {
        ctx.lineTo(waveX, waveY)
      }
    }
    ctx.stroke()

    // Combined signal indicator
    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.arc(centerX * 2 - 10, centerY + combinedY, 8, 0, 2 * Math.PI)
    ctx.fill()

    // Labels
    ctx.fillStyle = '#fff'
    ctx.font = '12px monospace'
    circles.forEach((circle, index) => {
      ctx.fillStyle = circle.color
      ctx.fillText(`${circle.frequency.toFixed(1)}Hz`, 10, 30 + index * 20)
    })
    ctx.fillStyle = '#fff'
    ctx.fillText('Combined →', 10, height - 20)

    animationRef.current = requestAnimationFrame((time) => draw(time))
  }, [circles])

  useEffect(() => {
    const animate = (time: number) => {
      draw(time)
    }
    animationRef.current = requestAnimationFrame(animate)
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [draw])

  return (
    <div>
      <canvas
        ref={canvasRef}
        width={800}
        height={400}
        style={{ border: '1px solid #333', display: 'block' }}
      />
      <div style={{ marginTop: '15px', display: 'flex', flexDirection: 'column', gap: '15px', alignItems: 'center' }}>
        {circles.map((circle, index) => (
          <div key={circle.id} style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <div style={{ color: circle.color, minWidth: '80px' }}>
              Circle {index + 1}:
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '3px', fontSize: '12px' }}>
                Frequency: {circle.frequency.toFixed(1)} Hz
              </label>
              <input
                type="range"
                min="0.2"
                max="4"
                step="0.2"
                value={circle.frequency}
                onChange={(e) => {
                  const newCircles = [...circles]
                  newCircles[index].frequency = parseFloat(e.target.value)
                  setCircles(newCircles)
                }}
                style={{ width: '150px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '3px', fontSize: '12px' }}>
                Amplitude: {circle.amplitude}
              </label>
              <input
                type="range"
                min="5"
                max="60"
                step="5"
                value={circle.amplitude}
                onChange={(e) => {
                  const newCircles = [...circles]
                  newCircles[index].amplitude = parseInt(e.target.value)
                  setCircles(newCircles)
                }}
                style={{ width: '150px' }}
              />
            </div>
          </div>
        ))}
        <div style={{ marginTop: '10px' }}>
          <button 
            onClick={() => {
              if (circles.length < 3) {
                const colors = ['#0ff', '#f0f', '#ff0']
                setCircles([...circles, {
                  id: Date.now(),
                  frequency: 3,
                  amplitude: 15,
                  color: colors[circles.length]
                }])
              }
            }}
            disabled={circles.length >= 3}
            style={{
              padding: '8px 16px',
              backgroundColor: circles.length >= 3 ? '#333' : '#0066cc',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: circles.length >= 3 ? 'not-allowed' : 'pointer'
            }}
          >
            {circles.length >= 3 ? 'Maximum 3 circles' : '+ Add Circle'}
          </button>
        </div>
      </div>
    </div>
  )
}

// Level 2: Wave Detective - analyze mystery waves
const WaveDetectiveVisualization: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number | undefined>(undefined)
  const [mysteryWave, setMysteryWave] = useState<keyof typeof WAVE_PRESETS>('square')
  const [discoveredCircles, setDiscoveredCircles] = useState<{ frequency: number, amplitude: number, color: string }[]>([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [gameScore, setGameScore] = useState({ correct: 0, total: 0 })
  
  const preset = WAVE_PRESETS[mysteryWave]
  const colors = ['#0ff', '#f0f', '#ff0']

  const analyzeWave = useCallback(() => {
    setIsAnalyzing(true)
    
    // Generate sample data from mystery wave
    const samples: number[] = []
    const sampleCount = 64
    
    for (let i = 0; i < sampleCount; i++) {
      let sample = 0
      preset.circles.forEach(circle => {
        sample += circle.amplitude * Math.sin(2 * Math.PI * circle.frequency * i / sampleCount)
      })
      samples.push(sample)
    }
    
    // Simulate analysis delay for effect
    setTimeout(() => {
      const analyzed = simpleFFT(samples)
      const discovered = analyzed.map((result, index) => ({
        frequency: result.frequency,
        amplitude: result.amplitude,
        color: colors[index] || '#fff'
      }))
      
      setDiscoveredCircles(discovered)
      setIsAnalyzing(false)
      
      // Score the analysis
      const correctFreqs = preset.circles.map(c => c.frequency).sort()
      const foundFreqs = discovered.map(c => c.frequency).sort()
      const matches = correctFreqs.filter(freq => 
        foundFreqs.some(found => Math.abs(found - freq) < 0.3)
      ).length
      
      setGameScore(prev => ({ 
        correct: prev.correct + matches, 
        total: prev.total + correctFreqs.length 
      }))
    }, 1000)
  }, [mysteryWave, preset])

  const draw = useCallback((time: number) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const centerX = width * 0.25
    const centerY = height / 2

    // Clear canvas
    ctx.fillStyle = '#0a0a0a'
    ctx.fillRect(0, 0, width, height)

    // Draw mystery wave (thick gray wave)
    ctx.strokeStyle = '#666'
    ctx.lineWidth = 8
    ctx.beginPath()
    for (let x = 0; x < width - centerX * 2; x++) {
      const waveX = centerX * 2 + x
      let waveY = centerY
      
      preset.circles.forEach(circle => {
        const angle = (x * 0.01 * circle.frequency) + (time * 0.001 * circle.frequency * 2 * Math.PI)
        waveY += circle.amplitude * Math.sin(angle)
      })
      
      if (x === 0) {
        ctx.moveTo(waveX, waveY)
      } else {
        ctx.lineTo(waveX, waveY)
      }
    }
    ctx.stroke()

    // Draw individual component waves if discovered
    if (discoveredCircles.length > 0) {
      discoveredCircles.forEach((circle) => {
        ctx.strokeStyle = circle.color + '60'
        ctx.lineWidth = 2
        ctx.beginPath()
        for (let x = 0; x < width - centerX * 2; x++) {
          const waveX = centerX * 2 + x
          const waveY = centerY + circle.amplitude * Math.sin((x * 0.01 * circle.frequency) + (time * 0.001 * circle.frequency * 2 * Math.PI))
          
          if (x === 0) {
            ctx.moveTo(waveX, waveY)
          } else {
            ctx.lineTo(waveX, waveY)
          }
        }
        ctx.stroke()
      })
    }

    // Draw mystery label
    ctx.fillStyle = '#666'
    ctx.font = '20px monospace'
    ctx.textAlign = 'center'
    ctx.fillText('MYSTERY WAVE', centerX, 40)
    
    // Draw discovered circles (if any)
    if (discoveredCircles.length > 0) {
      ctx.fillStyle = '#0f0'
      ctx.fillText('DISCOVERED!', centerX, height - 40)
      
      discoveredCircles.forEach((circle, index) => {
        const angle = (time * 0.001 * circle.frequency * 2 * Math.PI) % (2 * Math.PI)
        const circleX = centerX + circle.amplitude * Math.cos(angle)
        const circleY = centerY + circle.amplitude * Math.sin(angle) + index * 80 - 80

        // Draw circle track
        ctx.strokeStyle = circle.color + '40'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(centerX, centerY + index * 80 - 80, circle.amplitude, 0, 2 * Math.PI)
        ctx.stroke()

        // Draw spinning dot
        ctx.fillStyle = circle.color
        ctx.beginPath()
        ctx.arc(circleX, circleY, 8, 0, 2 * Math.PI)
        ctx.fill()

        // Frequency label
        ctx.fillStyle = circle.color
        ctx.font = '14px monospace'
        ctx.textAlign = 'left'
        ctx.fillText(`${circle.frequency.toFixed(1)}Hz`, 10, 80 + index * 20)
      })
    }

    // Analysis animation
    if (isAnalyzing) {
      const dots = '.'.repeat((Math.floor(time * 0.005) % 4) + 1)
      ctx.fillStyle = '#ff0'
      ctx.font = '16px monospace'
      ctx.textAlign = 'center'
      ctx.fillText(`ANALYZING${dots}`, centerX, centerY)
    }

    animationRef.current = requestAnimationFrame((time) => draw(time))
  }, [preset, discoveredCircles, isAnalyzing])

  useEffect(() => {
    const animate = (time: number) => {
      draw(time)
    }
    animationRef.current = requestAnimationFrame(animate)
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [draw])

  return (
    <div>
      <canvas
        ref={canvasRef}
        width={800}
        height={400}
        style={{ border: '1px solid #333', display: 'block' }}
      />
      <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <label>Mystery Wave:</label>
          <select 
            value={mysteryWave}
            onChange={(e) => {
              setMysteryWave(e.target.value as keyof typeof WAVE_PRESETS)
              setDiscoveredCircles([])
            }}
            style={{ 
              padding: '5px 10px', 
              backgroundColor: '#333', 
              color: 'white', 
              border: '1px solid #666',
              borderRadius: '4px'
            }}
          >
            {Object.entries(WAVE_PRESETS).map(([key, preset]) => (
              <option key={key} value={key}>{preset.name}</option>
            ))}
          </select>
        </div>
        
        <button 
          onClick={analyzeWave}
          disabled={isAnalyzing}
          style={{
            padding: '10px 20px',
            backgroundColor: isAnalyzing ? '#666' : '#0066cc',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            fontSize: '16px',
            cursor: isAnalyzing ? 'not-allowed' : 'pointer',
            minWidth: '160px'
          }}
        >
          {isAnalyzing ? 'ANALYZING...' : 'ANALYZE WAVE'}
        </button>

        <div style={{ textAlign: 'center', fontSize: '14px', opacity: 0.8 }}>
          <div>Detective Score: {gameScore.correct}/{gameScore.total} frequencies found</div>
          <div>Accuracy: {gameScore.total > 0 ? Math.round(100 * gameScore.correct / gameScore.total) : 0}%</div>
        </div>
      </div>
    </div>
  )
}

// Level 3: FFT Algorithm Visualization
const FFTAlgorithmVisualization: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [inputSize, setInputSize] = useState(8) // Powers of 2: 4, 8, 16
  const [algorithmStep, setAlgorithmStep] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const [showComparison, setShowComparison] = useState(false)
  const [dftTime, setDftTime] = useState(0)
  const [fftTime, setFftTime] = useState(0)

  // Generate sample input data
  const generateSampleData = useCallback((size: number) => {
    const data = []
    for (let i = 0; i < size; i++) {
      // Create a simple signal with a couple of frequencies
      const sample = Math.sin(2 * Math.PI * i / size) + 0.5 * Math.sin(4 * Math.PI * i / size)
      data.push(sample)
    }
    return data
  }, [])

  // Bit reversal function for FFT
  const bitReverse = (n: number, bits: number): number => {
    let result = 0
    for (let i = 0; i < bits; i++) {
      result = (result << 1) | (n & 1)
      n >>= 1
    }
    return result
  }

  // Simple DFT for comparison
  const dft = (data: number[]): number => {
    const start = performance.now()
    const N = data.length
    const result = []
    
    for (let k = 0; k < N; k++) {
      let real = 0, imag = 0
      for (let n = 0; n < N; n++) {
        const angle = -2 * Math.PI * k * n / N
        real += data[n] * Math.cos(angle)
        imag += data[n] * Math.sin(angle)
      }
      result.push(Math.sqrt(real * real + imag * imag))
    }
    
    return performance.now() - start
  }

  // Simplified FFT for timing comparison
  const fft = (data: number[]): number => {
    const start = performance.now()
    const N = data.length
    const bits = Math.log2(N)
    
    // Bit-reversal permutation
    const x = [...data]
    for (let i = 0; i < N; i++) {
      const j = bitReverse(i, bits)
      if (i < j) {
        [x[i], x[j]] = [x[j], x[i]]
      }
    }
    
    // Cooley-Tukey FFT
    for (let len = 2; len <= N; len *= 2) {
      for (let start = 0; start < N; start += len) {
        for (let k = 0; k < len / 2; k++) {
          const even = start + k
          const odd = start + k + len / 2
          
          const angle = -2 * Math.PI * k / len
          const cos = Math.cos(angle)
          
          const tReal = x[odd] * cos
          
          x[odd] = x[even] - tReal
          x[even] = x[even] + tReal
        }
      }
    }
    
    return performance.now() - start
  }

  const runPerformanceComparison = useCallback(() => {
    const data = generateSampleData(inputSize)
    
    // Run multiple times for better average
    let dftTotal = 0, fftTotal = 0
    const runs = 100
    
    for (let i = 0; i < runs; i++) {
      dftTotal += dft([...data])
      fftTotal += fft([...data])
    }
    
    setDftTime(dftTotal / runs)
    setFftTime(fftTotal / runs)
    setShowComparison(true)
  }, [inputSize, generateSampleData])

  const animateAlgorithm = useCallback(() => {
    setIsAnimating(true)
    setAlgorithmStep(0)
    
    const steps = Math.log2(inputSize)
    let currentStep = 0
    
    const stepInterval = setInterval(() => {
      currentStep++
      setAlgorithmStep(currentStep)
      
      if (currentStep >= steps) {
        clearInterval(stepInterval)
        setIsAnimating(false)
      }
    }, 1500)
  }, [inputSize])

  const drawVisualization = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height

    // Clear canvas
    ctx.fillStyle = '#0a0a0a'
    ctx.fillRect(0, 0, width, height)

    const data = generateSampleData(inputSize)
    const bits = Math.log2(inputSize)
    const nodeSpacing = width / (inputSize + 1)
    const levelSpacing = height / (bits + 2)

    // Draw input data
    ctx.fillStyle = '#666'
    ctx.font = '12px monospace'
    ctx.textAlign = 'center'
    ctx.fillText('INPUT DATA', width / 2, 20)

    for (let i = 0; i < inputSize; i++) {
      const x = (i + 1) * nodeSpacing
      const y = 50
      
      // Draw input value
      ctx.fillStyle = '#0ff'
      ctx.beginPath()
      ctx.arc(x, y, 8, 0, 2 * Math.PI)
      ctx.fill()
      
      ctx.fillStyle = '#fff'
      ctx.font = '10px monospace'
      ctx.fillText(data[i].toFixed(1), x, y - 15)
      ctx.fillText(`[${i}]`, x, y + 20)
    }

    // Draw bit-reversal reordering
    const reorderedY = 100
    ctx.fillStyle = '#666'
    ctx.font = '12px monospace'
    ctx.textAlign = 'center'
    ctx.fillText('BIT-REVERSED ORDER', width / 2, reorderedY - 20)

    for (let i = 0; i < inputSize; i++) {
      const originalIndex = bitReverse(i, bits)
      const x = (i + 1) * nodeSpacing
      
      // Draw reordered node
      ctx.fillStyle = '#f0f'
      ctx.beginPath()
      ctx.arc(x, reorderedY, 8, 0, 2 * Math.PI)
      ctx.fill()
      
      ctx.fillStyle = '#fff'
      ctx.font = '10px monospace'
      ctx.fillText(`[${originalIndex}]`, x, reorderedY + 20)
      
      // Draw reordering line
      ctx.strokeStyle = '#444'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo((originalIndex + 1) * nodeSpacing, 70)
      ctx.lineTo(x, reorderedY - 20)
      ctx.stroke()
    }

    // Draw butterfly diagram stages
    for (let stage = 0; stage < bits; stage++) {
      const stageY = 150 + stage * levelSpacing
      const stageSize = Math.pow(2, stage + 1)
      const groups = inputSize / stageSize
      
      ctx.fillStyle = '#666'
      ctx.font = '12px monospace'
      ctx.textAlign = 'left'
      ctx.fillText(`STAGE ${stage + 1} (${stageSize}-point butterflies)`, 10, stageY - 20)
      
      // Draw stage nodes
      for (let i = 0; i < inputSize; i++) {
        const x = (i + 1) * nodeSpacing
        const isActive = algorithmStep > stage && isAnimating
        
        ctx.fillStyle = isActive ? '#ff0' : (algorithmStep === stage + 1 ? '#0f0' : '#666')
        ctx.beginPath()
        ctx.arc(x, stageY, 6, 0, 2 * Math.PI)
        ctx.fill()
      }
      
      // Draw butterfly connections
      for (let group = 0; group < groups; group++) {
        const groupStart = group * stageSize
        const halfSize = stageSize / 2
        
        for (let i = 0; i < halfSize; i++) {
          const topIndex = groupStart + i
          const bottomIndex = groupStart + i + halfSize
          const topX = (topIndex + 1) * nodeSpacing
          const bottomX = (bottomIndex + 1) * nodeSpacing
          
          const isCurrentStep = algorithmStep === stage + 1
          ctx.strokeStyle = isCurrentStep ? '#0f0' : '#333'
          ctx.lineWidth = isCurrentStep ? 3 : 1
          
          // Draw butterfly lines
          ctx.beginPath()
          ctx.moveTo(topX, stageY)
          ctx.lineTo(bottomX, stageY)
          ctx.stroke()
          
          // Draw cross connections
          ctx.beginPath()
          ctx.moveTo(topX - 5, stageY - 5)
          ctx.lineTo(topX + 5, stageY + 5)
          ctx.moveTo(topX + 5, stageY - 5)
          ctx.lineTo(topX - 5, stageY + 5)
          ctx.stroke()
        }
      }
    }

    // Draw output
    const outputY = 150 + bits * levelSpacing
    ctx.fillStyle = '#666'
    ctx.font = '12px monospace'
    ctx.textAlign = 'center'
    ctx.fillText('FREQUENCY DOMAIN OUTPUT', width / 2, outputY + 30)

    for (let i = 0; i < inputSize; i++) {
      const x = (i + 1) * nodeSpacing
      
      ctx.fillStyle = algorithmStep >= bits ? '#0f0' : '#333'
      ctx.beginPath()
      ctx.arc(x, outputY, 8, 0, 2 * Math.PI)
      ctx.fill()
      
      if (algorithmStep >= bits) {
        ctx.fillStyle = '#fff'
        ctx.font = '10px monospace'
        ctx.fillText(`F[${i}]`, x, outputY + 20)
      }
    }

    // Show complexity comparison
    if (showComparison) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)'
      ctx.fillRect(width - 250, 10, 240, 120)
      
      ctx.strokeStyle = '#666'
      ctx.strokeRect(width - 250, 10, 240, 120)
      
      ctx.fillStyle = '#fff'
      ctx.font = '14px monospace'
      ctx.textAlign = 'left'
      ctx.fillText('PERFORMANCE (avg)', width - 240, 35)
      
      ctx.fillStyle = '#f66'
      ctx.fillText(`DFT: ${dftTime.toFixed(3)}ms`, width - 240, 55)
      ctx.fillText(`O(N²) = ${inputSize}² operations`, width - 240, 70)
      
      ctx.fillStyle = '#6f6'
      ctx.fillText(`FFT: ${fftTime.toFixed(3)}ms`, width - 240, 90)
      ctx.fillText(`O(N log N) = ${inputSize}×${Math.log2(inputSize)} ops`, width - 240, 105)
      
      const speedup = dftTime / fftTime
      ctx.fillStyle = '#ff0'
      ctx.fillText(`Speedup: ${speedup.toFixed(1)}x faster!`, width - 240, 120)
    }

  }, [inputSize, algorithmStep, isAnimating, showComparison, dftTime, fftTime, generateSampleData, bitReverse])

  useEffect(() => {
    drawVisualization()
  }, [drawVisualization])

  return (
    <div>
      <canvas
        ref={canvasRef}
        width={1000}
        height={600}
        style={{ border: '1px solid #333', display: 'block' }}
      />
      <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <div>
            <label style={{ marginRight: '10px' }}>Input Size:</label>
            <select 
              value={inputSize}
              onChange={(e) => {
                setInputSize(parseInt(e.target.value))
                setShowComparison(false)
                setAlgorithmStep(0)
              }}
              style={{ 
                padding: '5px 10px', 
                backgroundColor: '#333', 
                color: 'white', 
                border: '1px solid #666',
                borderRadius: '4px'
              }}
            >
              <option value={4}>4 points</option>
              <option value={8}>8 points</option>
              <option value={16}>16 points</option>
            </select>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '15px' }}>
          <button 
            onClick={animateAlgorithm}
            disabled={isAnimating}
            style={{
              padding: '10px 20px',
              backgroundColor: isAnimating ? '#666' : '#0066cc',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              cursor: isAnimating ? 'not-allowed' : 'pointer'
            }}
          >
            {isAnimating ? 'ANIMATING...' : 'ANIMATE ALGORITHM'}
          </button>

          <button 
            onClick={runPerformanceComparison}
            style={{
              padding: '10px 20px',
              backgroundColor: '#cc6600',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            COMPARE SPEED
          </button>

          <button 
            onClick={() => {
              setAlgorithmStep(0)
              setShowComparison(false)
              setIsAnimating(false)
            }}
            style={{
              padding: '10px 20px',
              backgroundColor: '#666',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            RESET
          </button>
        </div>

        <div style={{ textAlign: 'center', fontSize: '12px', opacity: 0.8, maxWidth: '800px' }}>
          <div>• <strong>Bit Reversal:</strong> Reorders input for efficient processing</div>
          <div>• <strong>Butterfly Operations:</strong> Each stage combines pairs efficiently</div>
          <div>• <strong>Complexity:</strong> DFT = O(N²) vs FFT = O(N log N)</div>
        </div>
      </div>
    </div>
  )
}


function App() {
  const [currentLevel, setCurrentLevel] = useState<Level>(1)
  
  return (
    <div style={{
      backgroundColor: '#0a0a0a',
      color: 'white',
      fontFamily: 'monospace',
      minHeight: '100vh',
      overflow: 'auto'
    }}>
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '20px',
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        {/* Header with level navigation */}
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h1 style={{ marginBottom: '15px' }}>FFT Learning Lab</h1>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '10px' }}>
            {([1, 2, 3] as Level[]).map(level => {
              return (
                <button
                  key={level}
                  onClick={() => setCurrentLevel(level)}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: currentLevel === level ? '#0066cc' : '#333',
                    color: 'white',
                    border: currentLevel === level ? '2px solid #00aaff' : '1px solid #666',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  Level {level}: {LEVELS[level]}
                </button>
              )
            })}
          </div>
          <div style={{ fontSize: '14px', opacity: 0.6 }}>
            {currentLevel === 1 ? 'Build waves from spinning circles' : 
             currentLevel === 2 ? 'Discover hidden circles in mystery waves' :
             'See how the FFT algorithm actually works'}
          </div>
        </div>

        {/* Level content */}
        {currentLevel === 1 && (
          <>
            <SpinningCircleVisualization />
            <div style={{ 
              marginTop: '20px', 
              textAlign: 'center', 
              opacity: 0.7, 
              fontSize: '14px',
              marginBottom: '40px'
            }}>
              <div>Individual colored circles create simple waves</div>
              <div>The thick WHITE wave is the sum of all circles</div>
              <div>This is how complex signals are built from simple frequencies!</div>
            </div>
          </>
        )}

        {currentLevel === 2 && (
          <>
            <WaveDetectiveVisualization />
            <div style={{ 
              marginTop: '20px', 
              textAlign: 'center', 
              opacity: 0.7, 
              fontSize: '14px',
              marginBottom: '40px'
            }}>
              <div>Choose a mystery wave and click ANALYZE</div>
              <div>Watch the FFT discover the hidden spinning circles!</div>
              <div>This is how frequency analysis works in real applications</div>
            </div>
          </>
        )}

        {currentLevel === 3 && (
          <>
            <FFTAlgorithmVisualization />
            <div style={{ 
              marginTop: '20px', 
              textAlign: 'center', 
              opacity: 0.7, 
              fontSize: '14px',
              marginBottom: '40px'
            }}>
              <div>Watch the Cooley-Tukey algorithm step-by-step</div>
              <div>See why FFT is O(N log N) instead of DFT's O(N²)</div>
              <div>Understand bit-reversal and butterfly operations</div>
            </div>
          </>
        )}

      </div>
    </div>
  )
}

export default App
