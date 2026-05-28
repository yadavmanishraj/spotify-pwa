'use client';
import React from 'react';

export const SkeletonCard = ({ isRound = false }) => (
    <div className="song-card" style={{ cursor: 'default' }}>
        <div style={{ 
            position: 'relative', 
            width: '100%', 
            paddingBottom: '100%', 
            marginBottom: '16px', 
            borderRadius: isRound ? '50%' : '4px',
            background: '#282828'
        }} className="skeleton" />
        <div className="skeleton skeleton-title" style={{ width: '80%' }} />
        <div className="skeleton skeleton-text" style={{ width: '60%' }} />
    </div>
);

export const SkeletonGreetingCard = () => (
    <div className="greeting-card skeleton" style={{ cursor: 'default', background: '#282828' }}>
        <div style={{ width: '80px', height: '80px', background: '#333' }} />
        <div className="skeleton skeleton-text" style={{ width: '100px', marginLeft: '16px', height: '16px' }} />
    </div>
);

export const SkeletonRow = () => (
    <div className="track-row" style={{ cursor: 'default' }}>
        <div className="skeleton" style={{ width: '20px', height: '14px' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="skeleton" style={{ width: '40px', height: '40px' }} />
            <div style={{ flex: 1 }}>
                <div className="skeleton skeleton-title" style={{ width: '120px', height: '14px' }} />
                <div className="skeleton skeleton-text" style={{ width: '80px', height: '10px' }} />
            </div>
        </div>
        <div className="skeleton" style={{ width: '100px', height: '14px' }} />
        <div className="skeleton" style={{ width: '40px', height: '14px', marginLeft: 'auto' }} />
    </div>
);

export const SkeletonHeader = () => (
    <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-end', padding: '24px' }}>
        <div className="skeleton" style={{ width: '232px', height: '232px' }} />
        <div style={{ flex: 1 }}>
            <div className="skeleton skeleton-text" style={{ width: '100px', height: '12px' }} />
            <div className="skeleton" style={{ width: '60%', height: '72px', margin: '16px 0' }} />
            <div className="skeleton skeleton-text" style={{ width: '200px', height: '14px' }} />
        </div>
    </div>
);
