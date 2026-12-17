import { NextResponse } from "next/server";
export async function GET(request: Request) {
 const q = new URL(request.url).searchParams.get("q")?.trim();
 if (!q || q.length > 80) return NextResponse.json({ results: [] });
 const key = process.env.RAWG_API_KEY;
 if (!key) return NextResponse.json({ results: [], message: "Add RAWG_API_KEY to enable game artwork search." });
 const upstream = await fetch(`https://api.rawg.io/api/games?key=${key}&search=${encodeURIComponent(q)}&page_size=8`, { next: { revalidate: 3600 } });
 if (!upstream.ok) return NextResponse.json({ results: [] }, { status: upstream.status });
 const data = await upstream.json();
 return NextResponse.json({ results: (data.results || []).map((g: any) => ({ title:g.name, cover:g.background_image, released:g.released, rating:g.rating, genres:(g.genres||[]).map((x:any)=>x.name).join(", ") })) });
}