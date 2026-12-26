import Icon from "@/components/ui/Icon";
import PublishedPlayer from "@/features/audio/PublishedPlayer";
import type { PublicDemo } from "@/features/audio/publication";
import ProfileVideos from "@/features/video/ProfileVideos";
import type { VisibleClip } from "@/features/video/visibility";
import type { Credit } from "./credits";

export default function Highlights({rows,demos,videos}:{
  rows:Credit[]; demos:PublicDemo[]; videos:VisibleClip[];
}) {
  if (!rows.length) return null;
  return <section className="nv-sheet">
    <h2><Icon name="cup" />Trabajos destacados</h2>
    <ol>{rows.map(row=>{
      const demo = demos.find(d=>d.id===row.demo_id);
      const video = videos.find(v=>v.id===row.video_id);
      return <li key={row.slot} className="nv-work">
        <div className="flex items-start gap-4">
          <span className="nv-work-index" aria-hidden="true">0{row.slot}</span>
          <div className="min-w-0 flex-1">
            <h3 className="text-xl font-bold">{row.title}</h3>
            <span className="text-purple-200">{row.credit}</span>
          </div>
          {row.work_year && <span className="font-semibold">{row.work_year}</span>}
        </div>
        {video && <ProfileVideos key={video.id} videos={[video]} />}
        {demo && <PublishedPlayer key={demo.id} demo={demo} />}
      </li>;
    })}</ol>
  </section>;
}
