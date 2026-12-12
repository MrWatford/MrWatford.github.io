"""Extract one validated record from the broadcaster's official YouTube Atom feed."""
import argparse, datetime as dt, json, re, urllib.request, xml.etree.ElementTree as ET

CHANNEL = 'UCVRaEwN-NRazng2d1-TKzQQ'
FEED = 'https://www.youtube.com/feeds/videos.xml?channel_id=' + CHANNEL
NS = {'atom': 'http://www.w3.org/2005/Atom', 'yt': 'http://www.youtube.com/xml/schemas/2015'}

def parse(data):
    if len(data) > 262144 or b'<!' in data:
        raise ValueError('Unexpected Atom input')
    root = ET.fromstring(data)
    records = []
    for entry in root.findall('atom:entry', NS):
        field = lambda key: entry.findtext(key, '', NS)
        video = field('yt:videoId')
        if field('yt:channelId') != CHANNEL or not re.fullmatch('[A-Za-z0-9_-]{11}', video):
            continue
        date = dt.datetime.fromisoformat(field('atom:published'))
        if date.tzinfo is None or date > dt.datetime.now(dt.timezone.utc) + dt.timedelta(minutes=10):
            continue
        records.append((date, video))
    date, video = max(records)
    return {'channel': CHANNEL, 'id': video, 'published': date.isoformat()}

if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--input', type=argparse.FileType('rb'))
    args = p.parse_args()
    if args.input:
        data = args.input.read(262145)
    else:
        with urllib.request.urlopen(FEED, timeout=20) as response:
            if response.geturl() != FEED:
                raise ValueError('Unexpected feed redirect')
            data = response.read(262145)
    print(json.dumps(parse(data), separators=(',', ':')))
