# FFT Learning Lab

An interactive web application for learning the Fast Fourier Transform (FFT) algorithm through visual demonstrations and hands-on exploration.

## Features

### Level 1: Wave Builder
- Interactive spinning circles that generate sine waves
- Real-time visualization of how individual frequencies combine to create complex waveforms
- Adjustable frequency and amplitude controls
- Visual representation of signal composition

### Level 2: Wave Detective
- Analyze mystery waves to discover their frequency components
- Interactive FFT analysis with visual feedback
- Multiple wave presets (square wave, sawtooth, musical chords)
- Detective scoring system to track analysis accuracy

### Level 3: Algorithm Deep Dive
- Step-by-step visualization of the Cooley-Tukey FFT algorithm
- Interactive butterfly diagram showing bit-reversal and operations
- Performance comparison between DFT O(N²) and FFT O(N log N)
- Real-time algorithm animation with educational explanations

## Technologies Used

- **React 19** with TypeScript
- **Canvas API** for real-time graphics and animations
- **Vite** for fast development and building
- **CSS3** for styling and responsive design

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone [repository-url]
cd fft-learning-lab
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Educational Goals

This project aims to make the Fast Fourier Transform algorithm accessible through:
- **Visual Learning**: No text explanations needed - learn through interaction
- **Progressive Complexity**: From basic wave concepts to algorithm internals  
- **Hands-on Exploration**: Drag, click, and modify parameters in real-time
- **Performance Understanding**: See why FFT is revolutionary for signal processing

## Live Demo

Visit the live application at: [To be deployed]

## Contributing

This is an educational project. Contributions that improve the learning experience are welcome!

## License

MIT License - feel free to use this project for educational purposes.