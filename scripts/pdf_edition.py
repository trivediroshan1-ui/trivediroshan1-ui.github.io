"""Small helpers to bring out a new edition of a finished PDF: change single lines with the PDF's own letters,
and add pages at the end without losing links, bookmarks or the reading order for screen readers.
Works with PDFs made by Chromium. Used by build-agent-book-two.py and build-agent-paper-two.py."""
import io, re, subprocess, warnings
import pikepdf

I, Op = pikepdf.ContentStreamInstruction, pikepdf.Operator


def cmap(f):
    if "/ToUnicode" not in f:
        return {}
    m, t = {}, f.ToUnicode.read_bytes().decode("latin1")
    for b in re.findall(r"beginbfchar(.*?)endbfchar", t, re.S):
        for a, u in re.findall(r"<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>", b):
            m[int(a, 16)] = bytes.fromhex(u).decode("utf-16-be")
    for b in re.findall(r"beginbfrange(.*?)endbfrange", t, re.S):
        for a, z, u in re.findall(r"<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>", b):
            for i in range(int(a, 16), int(z, 16) + 1):
                m[i] = chr(int(u, 16) + i - int(a, 16))
    return m


class Edition:
    def __init__(self, raw):
        self.pdf, self.maps, self.faces = pikepdf.open(io.BytesIO(raw)), {}, {}     # font: code -> letter. Typeface: letter -> (font, code, width)
        self.old = len(self.pdf.pages)
        for p in self.pdf.pages:
            for f in p.Resources.get("/Font", {}).values():
                self.learn(f)

    def learn(self, f):
        if f.objgen in self.maps:
            return
        m, face = cmap(f), str(f.FontDescriptor.FontName) if "/FontDescriptor" in f else f"font {f.objgen[0]}"
        self.maps[f.objgen] = (m, face)
        if "/FontMatrix" not in f:
            return
        first, wid, k = int(f.FirstChar), f.Widths, float(f.FontMatrix[0])
        for code, ch in m.items():
            if first <= code < first + len(wid):
                self.faces.setdefault(face, {}).setdefault(ch, (f, code, float(wid[code - first]) * k))

    def runs(self, ops, F):
        cur = font = None
        for i, o in enumerate(ops):
            k = str(o.operator)
            if k == "BT":
                cur = {"t": "", "a": i}
            elif k == "Tf":
                font, size = str(o.operands[0]), float(o.operands[1])
            elif k == "Tm" and cur is not None:
                cur["tm"] = i
            elif k == "Tj" and cur is not None:
                m, face = self.maps[F[font].objgen]
                cur["t"] += "".join(m.get(b, "?") for b in bytes(o.operands[0]))
                cur.setdefault("face", face), cur.setdefault("size", size)
            elif k == "ET":
                cur["z"] = i
                yield cur
                cur = None

    def width(self, text, face, size):
        return sum(self.faces[face][ch][2] for ch in text) * size

    def closest(self, face, text):
        """The same typeface, or the one most like it that has every letter of the new text"""
        mine = self.faces[face]
        if all(ch in mine for ch in text):
            return face
        kind = face.split("+")[-1]
        fit = [(sum(abs(mine[ch][2] - g[ch][2]) for ch in mine if ch in g) / sum(ch in g for ch in mine), f) for f, g in self.faces.items() if f.split("+")[-1] == kind and all(ch in g for ch in text) and len(set(g) & set(mine)) > 6]
        if not fit:                                                                 # no single one has them all: borrow only the missing letters
            own = dict(mine)
            for ch in sorted(set(text) - set(own)):
                near = [(sum(abs(own[c][2] - g[c][2]) for c in own if c in g) / sum(c in g for c in own), f) for f, g in self.faces.items() if f != face and f.split("+")[-1] == kind and ch in g and len(set(g) & set(own)) > min(6, len(own) // 2)]
                mine[ch] = self.faces[min(near)[1]][ch]
                print(f"  borrowed the letter {ch} for:", text)
            return face
        if min(fit)[0] > .012:
            print("  look at this line, its typeface is a little different:", text)
        return min(fit)[1]

    def rewrite(self, n, change, right=False):
        """Replaces whole lines on page n. change(old line) gives the new line, or None to leave it"""
        p, done = self.pdf.pages[n - 1], 0
        ops = list(pikepdf.parse_content_stream(p))
        for r in reversed(list(self.runs(ops, p.Resources.Font))):
            new = change(r["t"])
            if new is None:
                continue
            face, size, out, adv, last = self.closest(r["face"], new), r["size"], [], None, None
            tm = [float(x) for x in ops[r["tm"]].operands]
            if right:
                tm[4] += self.width(r["t"], r["face"], size) - self.width(new, face, size)
            for ch in new:
                f, code, w = self.faces[face][ch]
                name = next((k for k, v in p.Resources.Font.items() if v.objgen == f.objgen), None)
                if name is None:
                    name = f"/E{f.objgen[0]}"
                    p.Resources.Font[name] = f
                if adv is not None:
                    out.append(I([round(adv, 4), 0], Op("Td")))
                if name != last:
                    out.append(I([pikepdf.Name(name), size], Op("Tf")))
                    last = name
                out.append(I([pikepdf.String(bytes([code]))], Op("Tj")))
                adv = w * size
            ops[r["a"]:r["z"] + 1] = [ops[r["a"]], I(tm, Op("Tm")), *out, ops[r["z"]]]
            done += 1
        p.Contents = self.pdf.make_stream(pikepdf.unparse_content_stream(ops))
        return done

    def ink(self, n, test, rgb):
        """Gives the lines on page n another colour. test(line) says which ones"""
        p, done = self.pdf.pages[n - 1], 0
        ops = list(pikepdf.parse_content_stream(p))
        for r in reversed(list(self.runs(ops, p.Resources.Font))):
            if test(r["t"]):
                ops[r["a"]:r["z"] + 1] = [I([], Op("q")), I(list(rgb), Op("rg")), *ops[r["a"]:r["z"] + 1], I([], Op("Q"))]
                done += 1
        p.Contents = self.pdf.make_stream(pikepdf.unparse_content_stream(ops))
        return done

    def edit(self, lines, total):
        """lines: {page: {old line: new line}}. Also changes "Page 5 of 178" on every page"""
        for n in range(2, self.old + 1):
            assert self.rewrite(n, lambda t: t.replace(f"of {self.old}", f"of {total}") if t == f"Page {n} of {self.old}" else None, right=True) == 1, n
        for n, ed in lines.items():
            assert self.rewrite(n, ed.get) == len(ed), f"page {n}: a line to change wasn't found"

    def join(self, new, title, marks, mark="two"):
        """Adds the pages of another PDF, with link targets, reading order and bookmarks. marks: [(title, page)]. mark: goes before the names of table headers, a new one for each edition"""
        pdf = self.pdf
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")                                         # the link targets are copied right below
            pdf.pages.extend(new.pages)
        if "/Dests" not in pdf.Root:
            pdf.Root.Dests = pdf.make_indirect(pikepdf.Dictionary())
        for k, v in new.Root.get("/Dests", {}).items():
            pdf.Root.Dests[k] = pdf.copy_foreign(v) if v.is_indirect else pdf.copy_foreign(new.make_indirect(v))
        old, add = pdf.Root.StructTreeRoot, pdf.copy_foreign(new.Root.StructTreeRoot)
        shift, table, seen, ids = int(old.ParentTreeNextKey), pikepdf.Array(), set(), []

        def nums(node):
            for k in node.get("/Kids", []):
                yield from nums(k)
            a = node.get("/Nums", [])
            for i in range(0, len(a), 2):
                yield int(a[i]), a[i + 1]

        for plus, tree in ((0, old.ParentTree), (shift, add.ParentTree)):
            for k, v in nums(tree):
                table.append(k + plus)
                table.append(v)
        old.ParentTree = pdf.make_indirect(pikepdf.Dictionary(Nums=table))
        old.ParentTreeNextKey = shift + int(add.ParentTreeNextKey)

        def move(o):
            if o.is_indirect and o.objgen in seen:
                return
            if o.is_indirect:
                seen.add(o.objgen)
            for k in ("/StructParents", "/StructParent"):
                if k in o:
                    o[k] = int(o[k]) + shift

        for p in list(pdf.pages)[self.old:]:
            move(p.obj)
            for a in p.obj.get("/Annots", []):
                move(a)
            for x in p.Resources.get("/XObject", {}).values():
                move(x)

        def walk(s):                                                                # new names for the table headers, so they can't clash with the old ones
            if not isinstance(s, pikepdf.Dictionary) or "/S" not in s:
                return
            if "/ID" in s:
                s.ID = pikepdf.String(mark + "-" + str(s.ID))
                ids.append((str(s.ID), s))
            for a in (s.A if isinstance(s.get("/A"), pikepdf.Array) else [s.A] if "/A" in s else []):
                if isinstance(a, pikepdf.Dictionary) and "/Headers" in a:
                    a.Headers = pikepdf.Array([pikepdf.String(mark + "-" + str(h)) for h in a.Headers])
            k = s.get("/K")
            for c in (k if isinstance(k, pikepdf.Array) else [k] if k is not None else []):
                walk(c)

        part = add.K if isinstance(add.K, pikepdf.Dictionary) else add.K[0]
        walk(part)
        top, part.S = old.K if isinstance(old.K, pikepdf.Dictionary) else old.K[0], pikepdf.Name.Part
        part.P = top
        if not isinstance(top.K, pikepdf.Array):
            top.K = pikepdf.Array([top.K])
        top.K.append(part)
        if ids and "/IDTree" in old:
            ids.sort(key=lambda x: x[0])
            leaf = pdf.make_indirect(pikepdf.Dictionary(Names=pikepdf.Array([y for k, v in ids for y in (pikepdf.String(k), v)]), Limits=[pikepdf.String(ids[0][0]), pikepdf.String(ids[-1][0])]))
            if "/Kids" in old.IDTree:
                old.IDTree.Kids.append(leaf)
            else:
                n0 = [str(x) for x in list(old.IDTree.Names)[::2]]
                keep = pdf.make_indirect(pikepdf.Dictionary(Names=old.IDTree.Names, Limits=[pikepdf.String(n0[0]), pikepdf.String(n0[-1])]))
                old.IDTree = pdf.make_indirect(pikepdf.Dictionary(Kids=[keep, leaf]))
        with pdf.open_outline() as o:
            head = pikepdf.OutlineItem(title, self.old)
            for t, n in marks:
                head.children.append(pikepdf.OutlineItem(t, n - 1))
            o.root.append(head)

    def save(self, target, subject, tmp):
        with self.pdf.open_metadata() as m:
            m["dc:description"] = subject
        self.pdf.docinfo["/Subject"] = subject
        self.pdf.remove_unreferenced_resources()
        self.pdf.save(tmp, object_stream_mode=pikepdf.ObjectStreamMode.generate, compress_streams=True)
        subprocess.run(["qpdf", "--linearize", "--object-streams=generate", str(tmp), str(target)], check=True)        # quick to open on the web
        print("wrote", target, f"{target.stat().st_size / 1e6:.1f} MB")
