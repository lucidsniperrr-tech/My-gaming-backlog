"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
export default function Login() {
 const [email,setEmail]=useState(""); const [busy,setBusy]=useState(false); const [message,setMessage]=useState("");
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage("");const supabase=createClient();const {error}=await supabase.auth.signInWithOtp({email,options:{emailRedirectTo:`${location.origin}/auth/callback`}});setMessage(error?error.message:"Check your email for your secure sign-in link.");setBusy(false);}
 return <main className="login"><div className="loginbox"><div className="brandmark">P</div><p className="eyebrow">PLAYSTATION VAULT</p><h1>Your games.<br/><span>Your universe.</span></h1><p className="sub">Sign in with a magic link to access your library from any device.</p><form onSubmit={submit}><label>Email address</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/><button disabled={busy}>{busy?"Sending…":"Send sign-in link →"}</button></form>{message&&<p className="notice">{message}</p>}<a href="/">← Back to vault</a></div></main>
}