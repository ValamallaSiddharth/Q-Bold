'use client';
import AnimatedContent from './AnimatedContent';
import type { Anim } from './Reveal';
export default function RevealGroup({children,className='',anim='scale'}:{children:React.ReactNode;className?:string;anim?:Anim;itemClassName?:string;start?:number}){
  return <AnimatedContent className={className + " is-in"} distance={32} scale={anim==='scale'?.97:1} stagger={.08} duration={.65} threshold={.05}>{children}</AnimatedContent>;
}
