/* Original lesson curriculum. Completion is local practice evidence, not an official grade. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./engine.js"));else root.WatfordVideoLessons=factory(root.WatfordVideoEngine);})(globalThis,function(E){
"use strict";
const I="stock-photo-",V="stock-video-",M="stock-music-";
const A={earth:V+"jsc-continents",aurora:V+"jsc-aurora",moon:I+"nasa-as08-14-2506",saturn:I+"nasa-pia08823",mars:I+"nasa-pia17947",forest:V+"redwood-canopy-pan",fern:V+"redwood-fern-canyon-part-2-1",water:V+"redwood-waterfalls-1",lake:I+"usgs-unknown-lake-mt-rainier-national-park",yosemite:I+"usgs-yosemite-valley-and-merced-river",flower:I+"usgs-werc-great-basin-wildflowers",stream:I+"usgs-mountain-river-waterfall",paper:I+"bg-cream-paper",grid:I+"bg-blueprint",school:I+"commons-51439899",music:M+"bright-ideas",narration:"lesson-audio-orbit-narration",sports:V+"dvids-track-03"};
const clips=p=>p.tracks.flatMap(t=>t.clips),visual=p=>clips(p).filter(c=>c.type==="image"||c.type==="video"),images=p=>visual(p).filter(c=>c.type==="image"),texts=p=>clips(p).filter(c=>c.type==="text"),audio=p=>clips(p).filter(c=>c.type==="audio"),main=p=>p.tracks.find(t=>t.name==="Main video")?.clips.slice().sort((a,b)=>a.start-b.start)||[],used=(p,id)=>clips(p).some(c=>c.assetId===id),distinct=x=>new Set(x).size,am=(p,c)=>p.assets.find(a=>a.id===c.assetId),music=p=>audio(p).filter(c=>am(p,c)?.category==="Music"),sfx=p=>audio(p).filter(c=>am(p,c)?.category==="Sound Effects"),event=(s,name)=>s.events?.[name]===true;
const step=(text,target,hint,check)=>({text,target,hint,check});
const basic=(name,description,objective,challenge,steps)=>({name,description,objective,challenge,steps});
const lessons=[
 basic("Meet the Studio","Learn what the media bin, viewer, timeline and Inspector do. Your original source stays unchanged when you edit a clip.","Navigate the editing workspace, play and seek, name your first project and save an editable file.","Try moving the playhead to a precise frame and note what changes.",
 [step("Select the Earth clip on the timeline.","timeline-grid","Click the blue video clip; the Inspector should show its settings.",(p,s)=>event(s,"selected")),
 step("Press Play and watch at least part of the sample.","play","The viewer shows what the timeline plays. Pause before making changes.",(p,s)=>event(s,"played")),
 step("Move the playhead to another time.","scrubber","Drag the scrubber or click the timeline ruler.",(p,s)=>event(s,"seeked")),
 step("Give your film a new name.","project-name","Change the title at the top of the editor and press Enter or click away.",p=>p.name!=="L01 · Meet the Studio"&&p.name.trim().length>=3),
 step("Download your editable project file.","save-project","This saves media and edit settings, not just a finished film.",(p,s)=>event(s,"saved"))]),
 basic("Import and Organize","Stock footage and files from your device are both sources. Import a supplied practice picture, name a clip and arrange your media.","Import and use local media alongside built-in stock.","Try replacing the imported picture with a different local photograph.",
 [step("Import the practice photo downloaded from this lesson.","import-media","Use the downloadable photo on the lesson page. Your imported files stay on this device.",(p,s)=>event(s,"imported")&&p.assets.some(a=>!a.src&&a.type==="image")),
 step("Place a stock picture and your imported picture on the timeline.","media-grid","Select the Main video track, then choose the pictures from Media. The imported picture has no built-in stock path.",p=>visual(p).some(c=>!am(p,c)?.src)&&visual(p).some(c=>am(p,c)?.src)),
 step("Rename one clip in the Inspector so it describes the shot.","inspector-body","Select a clip, then use Clip name. Keep the name short and specific.",p=>visual(p).some(c=>c.name!==am(p,c)?.name&&c.name.trim().length>=3)),
 step("Preview your sequence.","play","Play after both clips are on the timeline.",(p,s)=>visual(p).length>=2&&event(s,"played"))]),
 basic("Timeline Essentials","The timeline controls when a shot appears. A short film usually opens wide, shows a detail and ends with a closing shot.","Arrange three supplied views in an intentional order.","Try a second opening shot and decide which sequence tells the clearer story.",
 [step("Add Forest canopy, Fern canyon and Waterfall to the Main video timeline.","media-grid","Search for the three shots. You can add them in any order and rearrange.",p=>[A.forest,A.fern,A.water].every(id=>used(p,id))),
 step("Arrange the shots in forest → fern → waterfall order.","timeline-grid","Move clips using drag or Inspector Start seconds; use end times to prevent overlapping.",p=>{const q=main(p).map(c=>c.assetId);return q.indexOf(A.forest)>=0&&q.indexOf(A.forest)<q.indexOf(A.fern)&&q.indexOf(A.fern)<q.indexOf(A.water);}),
 step("Change the timeline zoom so you can see different time detail.","timeline-zoom","Move the Zoom slider.",(p,s)=>event(s,"zoomed")),
 step("Play the ordered sequence.","play","Pause and check the cuts between all three shots.",(p,s)=>main(p).length>=3&&event(s,"played"))]),
 basic("Trim, Split and Rearrange","Trimming changes the part of a source used. Splitting creates two editable clips without cutting the original source file.","Remove unwanted material, split at the marker and use undo/redo.","Trim one clip in a different way and compare the results.",
 [step("Trim at least half a second from the first Earth clip.","inspector-body","Select Earth; move the playhead inside the clip and use Trim in, or use Source trim and shorten Length.",p=>main(p).some(c=>c.assetId===A.earth&&c.sourceIn>=.5)),
 step("Split the Aurora clip near its middle marker.","split","Click inside the Aurora clip, move to its marked midpoint and select Split (S).",p=>main(p).filter(c=>c.assetId===A.aurora).length>=2),
 step("Rearrange at least one resulting clip without invalid overlap.","timeline-grid","Choose a resulting clip, then move it to the end of the timeline or a free gap.",(p,s)=>event(s,"moved")),
 step("Undo one edit, then redo it.","undo","Undo and Redo recover your previous changes.",(p,s)=>event(s,"undone")&&event(s,"redone"))]),
 basic("Working with Photographs","Photos have duration even though they do not move. Contain shows the whole picture; Cover fills the frame and may crop edges.","Create a four-picture montage with thoughtful framing.","Try fitting a portrait image into a widescreen frame without losing its subject.",
 [step("Place four distinct photos on the timeline.","media-grid","Add the supplied nature and geography photographs.",p=>distinct(images(p).map(c=>c.assetId))>=4),
 step("Adjust the duration of at least one image.","inspector-body","Set Length to a different time from the default five seconds.",p=>images(p).some(c=>c.duration!==150)),
 step("Use both Contain and Cover in the montage.","inspector-body","The Fit control changes framing without changing the original image.",p=>images(p).some(c=>c.props.fit==="contain")&&images(p).some(c=>c.props.fit==="cover")),
 step("Add an original descriptive title.","add-title","Create a text overlay that names your story.",p=>texts(p).some(c=>c.text!=="Your title here"&&c.text.trim().length>3))]),
 basic("Titles, Captions and Credits","A title introduces a story, captions describe what viewers see, and credits identify creators and sources.","Use editable text overlays with good timing and readable placement.","Change a text color and compare readability on the video.",
 [step("Add and personalize an opening title.","media-grid","Select Titles, choose an opener and replace its words.",p=>texts(p).some(c=>["clean","cinematic","documentary","lower-center","sports","chapter","type-on","soft-fade"].includes(c.props.titleStyle)&&c.text.trim().length>3)),
 step("Add a caption to a different part of the film.","media-grid","Use a caption preset; seek to another point before adding.",p=>texts(p).some(c=>["subtitle","backed","annotation","question","quote","step","fact"].includes(c.props.titleStyle))),
 step("Add a source or credits card.","media-grid","Use Sources card or Rolling credits. Type appropriate media credit details.",p=>texts(p).some(c=>["roll","sources","crew","thanks","end"].includes(c.props.titleStyle)&&c.text.trim().length>3)),
 step("Adjust title placement or text size and keep it within the frame.","inspector-body","Use Position or Text size. Keep important text away from the outer edges.",p=>texts(p).some(c=>Math.abs(c.props.x)<=.28&&Math.abs(c.props.y)<=.37&&c.props.fontSize>=.035&&c.props.fontSize<=.1))]),
 basic("Transitions","Transitions connect shots, not just decorate them. Simple cuts often work best, while a dissolve or wipe can show a change.","Apply and adjust two distinct transitions between adjacent clips.","Compare a hard cut with a cross dissolve and choose one for the mood.",
 [step("Select the second visual clip and apply a transition.","media-grid","Choose Transitions and select a style; the timeline overlaps with the previous clip.",p=>main(p).some((c,i,a)=>i>0&&c.start<a[i-1].start+a[i-1].duration)),
 step("Use another transition style between the next two shots.","media-grid","Try a wipe or slide instead of the first style.",p=>distinct(main(p).filter((c,i,a)=>i>0&&c.start<a[i-1].start+a[i-1].duration).map(c=>c.props.transitionStyle))>=2),
 step("Adjust a transition duration to 0.6 seconds or more.","inspector-body","The transition must be shorter than both clips.",p=>main(p).some((c,i,a)=>i>0&&c.start<a[i-1].start+a[i-1].duration&&c.props.transitionIn>=18)),
 step("Preview across the transition.","play","Watch all three clips and notice whether the change feels natural.",(p,s)=>event(s,"played"))]),
 basic("Background Music","Music supports the story. A quiet bed beneath the film is often clearer than music at full volume.","Use an original cue, trim it, lower the volume and add fades.","Compare how different original moods change the same image.",
 [step("Add an original instrumental to the Music track.","media-grid","Choose Audio, search for a music cue, and select the Music track.",p=>music(p).length>=1),
 step("Shorten the cue to approximately the visual duration.","inspector-body","Set Length to match your visual film rather than leaving a long black ending.",p=>{const n=Math.max(0,...visual(p).map(c=>c.start+c.duration));return music(p).some(c=>c.duration/30<(am(p,c)?.duration||0)&&Math.abs(c.start+c.duration-n)<=30);}),
 step("Set music volume to 50% or less.","inspector-body","Use Volume in the Inspector.",p=>music(p).some(c=>c.props.gain>0&&c.props.gain<=.5)),
 step("Add both an audio fade-in and fade-out.","inspector-body","Try a half-second fade-in and a one-second fade-out.",p=>music(p).some(c=>c.props.fadeIn>=9&&c.props.fadeOut>=9))]),
 basic("Sound Effects and Mixing","Sound effects add emphasis and context. Music, narration and effects should support the story rather than compete.","Use three different timed effects with balanced gain.","Mute your music track briefly and listen for which sounds tell the story.",
 [step("Place three distinct sound effects on the intended audio track.","media-grid","Select Narration & effects or another unlocked audio track, then search Audio for effects.",p=>distinct(sfx(p).map(c=>c.assetId))>=3),
 step("Place effects at three distinct moments in the visual duration.","timeline-grid","Use Inspector Start seconds or move the effects on the timeline.",p=>distinct(sfx(p).map(c=>c.start))>=3&&sfx(p).every(c=>c.start<Math.max(0,...visual(p).map(v=>v.start+v.duration)))),
 step("Add and quiet the music bed.","inspector-body","Place a music cue on Music and lower gain to 35% or below.",p=>music(p).some(c=>c.props.gain>0&&c.props.gain<=.35)),
 step("Set at least two individual effects below full volume.","inspector-body","The listener should hear the intended sound without excessive loudness.",p=>sfx(p).filter(c=>c.props.gain>0&&c.props.gain<.95).length>=2)]),
 basic("Voiceovers","Narration helps explain what a viewer sees. You can record only with your permission, or use the provided practice narration instead.","Record or choose a sample narration, review it, place it and control the volume.","Write a one-sentence script that explains an image without merely repeating a caption.",
 [step("Use Record media to record a short voiceover, or choose the supplied practice narration from Audio.","record-media","To avoid microphone permission, use the supplied lesson audio. No student voice is required.",(p,s)=>event(s,"recorded")||used(p,A.narration)||audio(p).some(c=>!am(p,c)?.src)),
 step("Place the narration on Narration & effects, not over another clip.","timeline-grid","Select the narration track, then add the voice audio and adjust its start.",p=>p.tracks.some(t=>t.kind==="audio"&&t.name!=="Music"&&t.clips.some(c=>c.type==="audio"&&(c.assetId===A.narration||am(p,c)?.recorded||!am(p,c)?.src)))),
 step("Control narration volume so it remains audible.","inspector-body","Use Volume between 45% and 100%; if music is added, make it quieter.",p=>audio(p).some(c=>(c.assetId===A.narration||!am(p,c)?.src)&&c.props.gain>=.45&&c.props.gain<=1)),
 step("Play the project and listen to the narration.","play","Check speech clarity and trim long silence if needed.",(p,s)=>event(s,"played"))]),
 basic("Crop, Frame and Transform","Position, crop, scale and rotation change the composition. Picture-in-picture uses another visible video layer.","Reframe and rotate a shot, then place a smaller image over the main film.","Try a different picture-in-picture position that avoids hiding important text.",
 [step("Switch to Advanced Mode.","mode","Advanced Mode provides more tracks and crop controls.",p=>p.mode==="advanced"),
 step("Crop or reframe a source, and rotate a clip.","inspector-body","Try cropping a small edge, then set a visible rotation.",p=>visual(p).some(c=>Object.values(c.props.crop).some(v=>v>.01))&&visual(p).some(c=>Math.abs(c.props.rotation)>=3)),
 step("Add a visual track with a smaller image over the main shot.","add-track","Add a Visual track, choose a picture, set Scale to 50% and move it above the main film.",p=>p.tracks.filter(t=>t.kind==="visual").some(t=>t.clips.some(c=>c.type==="image"&&c.props.scale<.8&&visual(p).some(v=>v.id!==c.id&&v.start<c.start+c.duration&&c.start<v.start+v.duration)))),
 step("Move the inset away from the center.","inspector-body","Use Position X or Y; keep the inset within the frame.",p=>visual(p).some(c=>c.type==="image"&&c.props.scale<.8&&(Math.abs(c.props.x)>=.1||Math.abs(c.props.y)>=.1)))]),
 basic("Lighting and Color","Brightness affects overall light, contrast separates light and dark, and saturation changes color intensity.","Adjust all three properties, then compare before and after.","Try making a bright outdoor shot look calmer while preserving detail.",
 [step("Adjust brightness on a source image or video.","inspector-body","Start around 90% or 110% instead of using extremes.",p=>visual(p).some(c=>Math.abs(c.props.brightness-1)>=.05)),
 step("Adjust contrast.","inspector-body","Contrast can make shapes easier to see, but too much removes detail.",p=>visual(p).some(c=>Math.abs(c.props.contrast-1)>=.05)),
 step("Adjust saturation.","inspector-body","Try 80% saturation for a softer look.",p=>visual(p).some(c=>Math.abs(c.props.saturation-1)>=.05)),
 step("Undo and redo an adjustment to compare before and after.","undo","Compare the viewer before restoring your choice.",(p,s)=>event(s,"undone")&&event(s,"redone"))]),
 basic("Effects and Style","A style should serve the story. Grayscale removes color; a vignette gently shades the edge of the frame.","Apply two non-destructive effects, reset one and compare.","Decide which visual style fits a calm documentary versus a sports reel.",
 [step("Set saturation to 0% for a grayscale look.","inspector-body","Select a photo and set Saturation to zero.",p=>visual(p).some(c=>c.props.saturation===0)),
 step("Apply a vignette to a second clip in Advanced Mode.","inspector-body","Switch mode, select another clip, then adjust Vignette.",p=>visual(p).some(c=>(c.props.vignette||0)>=.15)),
 step("Undo or reset an effect, then restore the version you prefer.","undo","Use Undo/Redo to compare the effect without harming the source.",(p,s)=>event(s,"undone")&&event(s,"redone")),
 step("Preview the edited sequence.","play","Check that you can still see the important details.",(p,s)=>event(s,"played"))]),
 basic("Speed and Time","Changing playback speed changes how much source footage fits into a clip. A freeze frame holds a single moment.","Create a slow clip, a fast clip and a freeze-frame cut.","Try the same event at different speeds and explain which is easier to understand.",
 [step("Slow one video clip to 0.5× or less.","inspector-body","If the source is short, shorten the timeline clip first.",p=>visual(p).some(c=>c.type==="video"&&c.speed<=.5&&!c.freeze)),
 step("Speed another video clip above 1×.","inspector-body","Use a short source range so the speed fits the available footage.",p=>visual(p).some(c=>c.type==="video"&&c.speed>1&&!c.freeze)),
 step("Create a freeze frame from a video clip.","inspector-body","Duplicate or split a clip and enable Freeze frame in Advanced Mode.",p=>visual(p).some(c=>c.type==="video"&&c.freeze)),
 step("Play and compare the three treatments.","play","Notice how the movement changes.",(p,s)=>event(s,"played"))]),
 basic("Layers and Advanced Timeline","Later visual layers appear in front of earlier layers. Lock protects a track; mute silences audio.","Create layers, reorder one, and use a track flag intentionally.","Try soloing your narration to listen for editing mistakes.",
 [step("Use Advanced Mode and add a fifth track.","add-track","Choose Visual or Audio depending on your goal.",p=>p.mode==="advanced"&&p.tracks.length>=5),
 step("Place media or text on two overlapping visual tracks.","timeline-grid","Choose the new visual track and add an image or title at an existing time.",p=>p.tracks.filter(t=>t.kind==="visual").some(t=>t.clips.some(c=>p.tracks.some(o=>o.id!==t.id&&o.kind==="visual"&&o.clips.some(x=>x.start<c.start+c.duration&&c.start<x.start+x.duration))))),
 step("Reorder a track using the up/down track buttons.","timeline-grid","Moving a visual track changes the layer order.",(p,s)=>event(s,"trackReordered")),
 step("Lock or mute a track and check the result.","timeline-grid","Use L or M on a track label; undo restores the flag.",p=>p.tracks.some(t=>t.locked||t.muted))]),
 basic("Motion and Keyframes","A keyframe records a property at a specific time. The editor interpolates values between keyframes.","Animate scale or position with at least two keyframes.","Try adding a gentle fade using two opacity keyframes.",
 [step("Select a visual clip in Advanced Mode.","mode","Choose Advanced, then select a photo or video on the timeline.",p=>p.mode==="advanced"),
 step("Set a motion keyframe near the beginning of a clip.","inspector-body","Move inside the clip and choose Set motion keyframe.",p=>visual(p).some(c=>c.props.keyframes.length>=1)),
 step("Move later in the same clip, change scale or position, then add a second keyframe.","inspector-body","Use Scale or Position in the Inspector before setting the later keyframe.",p=>visual(p).some(c=>{const k=c.props.keyframes;return k.length>=2&&k.some(x=>x.scale!==k[0].scale||x.x!==k[0].x||x.y!==k[0].y||x.opacity!==k[0].opacity);})),
 step("Play to observe the intermediate movement.","play","The animation should be gradual between its different keyframes.",(p,s)=>event(s,"played"))]),
 basic("Storyboarding and Scripts","A storyboard helps you decide what happens before you film. A script records the words and action; a shot list helps organize footage.","Plan four to six shots, write narration and link media.","Reorder two planned shots and see whether the story flows better.",
 [step("Create four to six storyboard cards with meaningful descriptions.","planner","Use Production Planner and Add shot; describe each shot in your own words.",p=>p.planner.storyboard.length>=4&&p.planner.storyboard.length<=6&&p.planner.storyboard.every(x=>x.description.trim().length>=6)),
 step("Link at least three cards to source media.","planner","Choose an image or video from your project for each planned shot.",p=>p.planner.storyboard.filter(x=>x.assetId).length>=3),
 step("Write a brief script with at least 20 words.","planner","Use the script writer to plan what the audience will hear or read.",p=>p.planner.script.trim().split(/\s+/).filter(Boolean).length>=20),
 step("Create at least four entries in the shot list.","planner","List each shot, its framing and estimated duration.",p=>p.planner.shots.length>=4&&p.planner.shots.every(x=>x.media.trim().length>0||x.notes.trim().length>0))]),
 basic("Editing for Different Formats","Widescreen, square and vertical frames have different safe areas. Reframe your source and text so the audience can see the important content.","Change the format and adjust the media and title placement.","Try both square and vertical formats and choose one for a phone screen.",
 [step("Change the film to square or vertical.","format","Use the format selector beside the viewer.",p=>p.format==="1:1"||p.format==="9:16"),
 step("Reframe at least one image or video for the new aspect ratio.","inspector-body","Use Contain or adjust Scale and Position to keep the subject visible.",p=>visual(p).some(c=>c.props.fit==="contain"||c.props.scale!==1||Math.abs(c.props.x)>.02||Math.abs(c.props.y)>.02)),
 step("Adjust the title to a safe area and readable text size.","inspector-body","Keep important title text away from frame edges, particularly in vertical format.",p=>texts(p).some(c=>Math.abs(c.props.x)<=.26&&Math.abs(c.props.y)<=.34&&c.props.fontSize>=.035&&c.props.fontSize<=.09)),
 step("Preview the new aspect ratio.","play","Check the subject, title and source credits remain visible.",(p,s)=>event(s,"played"))]),
 basic("Save, Reopen and Export","An editable project contains source media and your timeline. A finished exported video is for playback; it is not the same as your editable project.","Download, reopen, and export a verified video.","Open the finished video in a media player and compare it with the editor.",
 [step("Download an editable project file.","save-project","Choose Save project, then keep the .watfordvideo file.",(p,s)=>event(s,"saved")),
 step("Reopen the downloaded editable project file.","open-project","Select Open project file and choose the file you just saved.",(p,s)=>event(s,"reopened")),
 step("Export the film as MP4 or WebM using a supported format.","export","Use a short 480p export on a slower device. The editor checks its dimensions and duration.",(p,s)=>event(s,"exported")),
 step("Play the reopened project.","play","Check the timeline, images and original music are still present.",(p,s)=>event(s,"played")&&event(s,"reopened"))]),
 basic("Tell a Complete Story","A short film should have a purpose, beginning, middle and ending. Plan it first, then choose shots and sound that support the message.","Plan and create an original 30–60 second film with titles, music or narration and appropriate credits.","Ask a classmate what they understood from the film before you tell them your intent.",
 [step("Plan at least four shots with meaningful descriptions.","planner","Write an opening, development and closing idea.",p=>p.planner.storyboard.length>=4&&p.planner.storyboard.every(x=>x.description.trim().length>=5)),
 step("Build a 30–60 second film using at least five distinct visual shots.","timeline-grid","Combine stills and genuine video clips; extend stills or use additional shots when needed.",p=>E.extent(p)>=900&&E.extent(p)<=1800&&distinct(visual(p).map(c=>c.assetId))>=5),
 step("Include an opening title and a closing title or credits.","media-grid","Use an opener at the start and end slate, sources or rolling credits near the end.",p=>texts(p).some(c=>c.start<=90&&c.text.trim().length>3)&&texts(p).some(c=>c.start+c.duration>=E.extent(p)-30&&["roll","crew","sources","thanks","end"].includes(c.props.titleStyle))),
 step("Add meaningful original music or narration with controlled gain.","inspector-body","Keep an audible track between 15% and 80%; speech should be clear.",p=>audio(p).some(c=>c.props.gain>=.15&&c.props.gain<=.8&&c.duration>=60)),
 step("Review your film and save an editable project.","save-project","Check spelling, story clarity, factual accuracy and the appropriate media credits. Your teacher evaluates creative quality.",(p,s)=>event(s,"played")&&event(s,"saved"))])
];

// Classroom Film Repair: deliberately flawed, editable projects with objective readiness checks.
const gapless=p=>{const rows=main(p);return rows.length===3&&rows[0].start===0&&rows.every((c,i)=>!i||c.start===rows[i-1].start+rows[i-1].duration);};
const ordered=p=>main(p).map(c=>c.assetId).join('|')===[A.forest,A.fern,A.water].join('|');
const clearTitle=p=>texts(p).some(c=>c.start===0&&c.duration>=90&&c.text.trim().length>=3&&c.props.fontSize>=.05&&c.props.fontSize<=.12&&Math.abs(c.props.x)<=.22&&Math.abs(c.props.y)<=.3&&c.props.opacity>=.85);
const balanced=p=>music(p).some(c=>c.props.gain>=.2&&c.props.gain<=.5&&c.props.fadeIn>=15&&c.props.fadeOut>=15&&p.tracks.find(t=>t.clips.includes(c))?.muted===false);
const framed=p=>p.format==="9:16"&&main(p).length===3&&main(p).every(c=>Math.abs(c.props.x)<=.15&&Math.abs(c.props.y)<=.15&&c.props.scale>=.75&&c.props.scale<=1.2&&c.props.rotation===0&&c.props.fit==="contain");
const repairLessons=[
 basic("Broken Timeline","The nature story starts with a waterfall, pauses on a black gap, and ends out of order.","Restore a 12-second forest, fern, waterfall sequence with no blank gaps.","Imagine the viewer is walking through a forest.",[
 step("Put the shots in Forest → Fern canyon → Waterfall order.","timeline-grid","Select each blue clip. Use Start (seconds). Move Waterfall temporarily to 14 seconds, Forest to 0, Fern to 4, then Waterfall to 8.",ordered),
 step("Remove all black gaps without deleting a shot.","timeline-grid","Each clip should last 4 seconds. The next clip begins exactly where the previous clip ends.",p=>gapless(p)&&E.extent(p)===360),
 step("Play the repaired film from the beginning.","play","Press Play and check that there are no black gaps.",(p,s)=>ordered(p)&&gapless(p)&&event(s,"played"))]),
 basic("Bad Audio Mix","The film has a backing track, but the Music track is muted and its level is too high.","Restore gentle sound with music at 20–50% and fades at both ends.","Listen for an easy, gentle ending.",[
 step("Unmute the Music track.","timeline-grid","Click M beside Music so the track is not muted.",p=>p.tracks.find(t=>t.name==="Music")?.muted===false),
 step("Set music volume to 20–50%.","inspector-body","Select the green music clip. Change Volume (%) to 35.",p=>music(p).some(c=>c.props.gain>=.2&&c.props.gain<=.5)),
 step("Add at least half a second of fade in and fade out.","inspector-body","Set Audio fade in and Audio fade out to 0.5 seconds or more.",balanced),
 step("Play and listen to the revised film.","play","The sound should start gently and finish smoothly.",(p,s)=>balanced(p)&&event(s,"played"))]),
 basic("Unreadable Titles","The opening text is too tiny, off-center and disappears too quickly.","Make the existing title readable without replacing the story.","Use clear, short words and a comfortable margin.",[
 step("Change the title to a clear opening line.","inspector-body","Select the title clip; edit its text to describe the forest film.",p=>texts(p).some(c=>c.text.trim().length>=3&&c.text!=="TITLE")),
 step("Move the title into the frame and give it a readable size.","inspector-body","Set Position X and Y near 0%. Set Text size to about 7–10% and Opacity to 100%.",p=>texts(p).some(c=>Math.abs(c.props.x)<=.22&&Math.abs(c.props.y)<=.3&&c.props.opacity>=.85&&c.props.fontSize>=.05&&c.props.fontSize<=.12)),
 step("Keep the title visible for at least 3 seconds.","inspector-body","Set Start to 0 seconds and Length to 3–4 seconds.",clearTitle),
 step("Play the opening and read the title aloud to yourself.","play","Make sure a viewer has enough time to read it.",(p,s)=>clearTitle(p)&&event(s,"played"))]),
 basic("Poor Framing","The film was supposed to be vertical, but it is wide and its pictures are badly zoomed and positioned.","Make a correctly framed vertical short.","Check the full phone-shaped frame.",[
 step("Switch the video format to 9:16 Vertical.","format","Use Video format above the preview.",p=>p.format==="9:16"),
 step("Recenter and straighten all three visual clips.","inspector-body","For each clip set Position X and Y to 0, Rotation to 0, and Scale to 100.",p=>main(p).length===3&&main(p).every(c=>Math.abs(c.props.x)<=.15&&Math.abs(c.props.y)<=.15&&c.props.rotation===0&&c.props.scale>=.75&&c.props.scale<=1.2)),
 step("Use Contain so the whole picture is visible.","inspector-body","Select each clip and choose Fit → Contain.",framed),
 step("Play the vertical film and check the important subject is visible.","play","Use the preview before you export.",(p,s)=>framed(p)&&event(s,"played"))]),
 basic("Complete Film Rescue","A short nature film has a broken shot order, a loud muted soundtrack and an unreadable opening title.","Fix all three issues and deliver a polished 12-second film.","A strong final edit combines clear visuals, readable words and gentle sound.",[
 step("Restore Forest → Fern canyon → Waterfall without any gaps.","timeline-grid","Move Waterfall temporarily to 14 seconds, Forest to 0, Fern to 4, then Waterfall to 8.",p=>ordered(p)&&gapless(p)&&E.extent(p)===360),
 step("Fix the music volume, unmute it and add fades.","inspector-body","Music at 20–50%, with fades of at least half a second.",balanced),
 step("Fix the title text, position, size and display time.","inspector-body","Make it readable and centered for at least 3 seconds.",p=>clearTitle(p)&&texts(p).some(c=>c.text!=="TITLE")),
 step("Preview the whole corrected film.","play","Play from the start. Check the sound, shot order and title.",(p,s)=>ordered(p)&&gapless(p)&&balanced(p)&&clearTitle(p)&&event(s,"played"))])
];
lessons.push(...repairLessons);
function repairStarter(id,catalog){
 const n=Number(id.slice(1)),l=lessons[n-1],e=new E.Engine(E.create(id+" · "+l.name)),mainTrack=e.project.tracks[2].id,titleTrack=e.project.tracks[3].id,musicTrack=e.project.tracks[0].id;
 const ids=[A.forest,A.fern,A.water,...([22,25].includes(n)?[A.music]:[])];
 for(const aid of ids){const a=catalog.find(x=>x.id===aid);if(!a)throw Error("Missing repair source: "+aid);e.addAsset(a);}
 const badTimeline=[21,25].includes(n);
 const seq=badTimeline?[A.water,A.forest,A.fern]:[A.forest,A.fern,A.water],starts=badTimeline?[0,180,300]:[0,120,240]; // 2-second gap deliberately present
 seq.forEach((aid,i)=>{const cid=e.insert(mainTrack,aid,starts[i],120);if(n===24)e.updateClip(cid,{props:{x:.65,y:-.35,scale:1.9,rotation:12,fit:"cover"}});});
 if([22,25].includes(n)){
 const cid=e.insert(musicTrack,A.music,0,360);e.updateClip(cid,{props:{gain:1,fadeIn:0,fadeOut:0}});
 e.edit("Prepare muted music",p=>p.tracks.find(t=>t.id===musicTrack).muted=true);
 }
 if([23,25].includes(n)){const cid=e.insert(titleTrack,null,0,30);e.updateClip(cid,{text:"TITLE",props:{fontSize:.02,x:.75,y:.8,opacity:.5,titleStyle:"clean",titleMotion:"fade",color:"#ffffff"}});}
 e.undoStack=[];e.redoStack=[];return e.project;
}
lessons.forEach((l,i)=>{l.id="L"+String(i+1).padStart(2,"0");l.time=i===19?"20–30 min":"10–20 min";l.demo="../../../images/academy/video-stock/lesson-demos/"+(i<20?l.id:["L04","L08","L06","L18","L20"][i-20])+".mp4";});
const mediaSeeds=[
 [A.earth],[A.yosemite,A.flower],[A.forest,A.fern,A.water],[A.earth,A.aurora],[A.yosemite,A.flower,A.lake,A.stream],[A.earth,A.aurora,A.moon],[A.forest,A.fern,A.water],[A.yosemite,A.earth,A.moon],[A.earth,A.aurora,A.music],[A.earth,A.aurora,A.narration],[A.yosemite,A.flower,A.earth],[A.flower,A.lake],[A.yosemite,A.flower],[A.earth,A.aurora,A.forest],[A.forest,A.fern,A.music],[A.yosemite],[A.earth,A.moon,A.saturn,A.mars],[A.saturn,A.moon],[A.earth,A.moon,A.music],[A.earth,A.aurora,A.moon,A.saturn,A.mars,A.forest,A.water,A.music]
];
function createStarter(id,catalog,extra=[]){
 const index=lessons.findIndex(l=>l.id===id);if(index<0)throw Error("Unknown lesson");if(index>=20)return repairStarter(id,catalog);const l=lessons[index],pool=[...catalog,...extra],e=new E.Engine(E.create(l.id+" · "+l.name)),track=e.project.tracks[2].id,overlay=e.project.tracks[3].id,ids=mediaSeeds[index];
 for(const aId of ids){const a=pool.find(x=>x.id===aId);if(!a)throw Error("Missing lesson source: "+aId);e.addAsset(a);}
 // Lessons that teach placing media must begin with empty source tracks. All others have a targeted editable starter.
 const empty=[1,2,4,16,19].includes(index);
 if(!empty){let at=0;
  let assets=ids.filter(a=>pool.find(x=>x.id===a).type!=="audio");if(index===3)assets=[A.earth,A.aurora];if(index===13)assets=[A.earth,A.aurora,A.forest];
  for(const aid of assets){const a=pool.find(x=>x.id===aid),seconds=index===3?6:index===13?2.5:4,d=Math.min(Math.floor((a.duration||5)*E.FPS),Math.round(seconds*E.FPS));let cid=e.insert(track,aid,at,d);if(index===17)e.updateClip(cid,{props:{fit:"cover"}});at+=d;}
  if(index===3)e.marker(9*E.FPS,"Split the middle of Aurora");
  if(index===17){const c=e.insert(overlay,null,0,120);e.updateClip(c,{text:"SATURN AND ITS RINGS",props:{titleStyle:"clean",titleMotion:"fade",fontSize:.12,y:.4}});}
  if(index===18){const m=e.insert(e.project.tracks[0].id,A.music,0,E.extent(e.project));e.updateClip(m,{props:{gain:.4,fadeIn:12,fadeOut:20}});}
 }
 if(index===8){for(const a of pool.filter(a=>a.category==="Sound Effects").slice(0,3))e.addAsset(a);}
 e.undoStack=[];e.redoStack=[];return e.project;
}
function check(id,p,state={events:{}}){const l=lessons.find(x=>x.id===id);if(!l)throw Error("Unknown lesson");E.validate(p);const results=l.steps.map(s=>({text:s.text,target:s.target,hint:s.hint,met:!!s.check(p,state)}));return {id,results,total:results.length,met:results.filter(x=>x.met).length,complete:results.every(x=>x.met)};}
return {lessons,createStarter,check,A};
});

