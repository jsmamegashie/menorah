'use client';
import {useEffect,useState,type ReactNode} from 'react';
import {createPortal} from 'react-dom';
// Renders pop-ups at the top of the page so a parent section can never trap or clip them.
export function Portal({children}:{children:ReactNode}){const [ok,setOk]=useState(false);useEffect(()=>setOk(true),[]);return ok?createPortal(children,document.body):null}
