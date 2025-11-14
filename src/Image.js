import React, { useState } from 'react'

const Imaged = ({ src, alt, style, className }) => {
    const [loaded, setLoaded] = useState(false);
    return (
        <div className={`img ${className}`} style={style}>
            {!loaded && <div className='skeltonImage'></div>}
            <img src={src} alt={alt} onLoad={() => {setLoaded(true)}} />
        </div>
    )
}

export default Imaged
