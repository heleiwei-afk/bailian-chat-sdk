import React from 'react';

export function WaveformAnimation() {
  return (
    <div className="bl-waveform">
      {[...Array(20)].map((_, i) => (
        <div 
          key={i} 
          className="bl-waveform-bar"
          style={{ animationDelay: `${i * 0.05}s` }}
        />
      ))}
    </div>
  );
}
