"""在本机把全库网页编辑器导出的 ZIP 恢复到全新的剪映草稿子目录。

使用 Python 3.9 或更高版本。双击运行即可选择文件，也可在命令行传入 ZIP 和草稿根目录。
只处理本编辑器导出的包，无网络请求，不修改现有草稿或剪映数据库。
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import stat
import tempfile
import time
import uuid
import zipfile

DOCS = ("draft_content.json", "draft_meta_info.json", "edit-check.json")
INDEX = "portable.json"
COVER = "draft_cover.jpg"
PICTURE = re.compile(r"Materials/(?:blank_alpha|layer_[0-9]{5})\.png")
MOVIE = re.compile(r"Materials/source\.(?:mp4|mov|m4v|mkv|webm)")
AUDIO = re.compile(r"Materials/(?:voice|sound_[0-9]{5})\.wav")
FORMAT = "english-exam-edit/portable-1"


def ensure(ok, reason):
    if not ok:
        raise ValueError(reason)


def encode(value):
    return json.dumps(value, ensure_ascii=False, allow_nan=False, separators=(",", ":")).encode("utf-8")


def inspect_archive(bundle, parent):
    names = set()
    total = 0
    for entry in bundle.infolist():
        name = entry.filename
        ensure(name == entry.orig_filename and name not in names, "包内文件名重复或无效。")
        ensure(name in DOCS + (INDEX, COVER) or PICTURE.fullmatch(name) or MOVIE.fullmatch(name) or AUDIO.fullmatch(name),
               "只支持 Magic 动效仓库网页编辑器导出的工程。")
        ensure(not entry.flag_bits & 1 and not entry.external_attr & 0x400 and
               stat.S_IFMT(entry.external_attr >> 16) in (0, stat.S_IFREG), "不接受加密文件或链接。")
        limit = (256 if name in DOCS else 16 if name == INDEX else
                 768 if MOVIE.fullmatch(name) or name == "Materials/voice.wav" else 100) * 1024 * 1024
        ensure(0 < entry.file_size <= limit, "文件大小异常。")
        total += entry.file_size
        names.add(name)
    ensure(total <= 4 * 1024 ** 3 and total * 1.1 < shutil.disk_usage(parent).free,
           "工程过大或目标磁盘剩余空间不足。")
    ensure(set(DOCS + (INDEX,)) <= names and
           sum(n == "Materials/blank_alpha.png" or bool(MOVIE.fullmatch(n)) for n in names) == 1,
           "工程缺少底片或必要文件。")
    index = json.loads(bundle.read(INDEX))
    ensure(index["format"] == FORMAT, "迁移包版本不受支持。")
    checks = index["sha256"]
    ensure(isinstance(checks, dict) and set(checks) == names - {INDEX}, "文件与校验清单不一致。")
    documents = []
    for part in DOCS:
        raw = bundle.read(part)
        ensure(hashlib.sha256(raw).hexdigest() == checks[part], "工程描述校验失败。")
        documents.append(json.loads(raw))
    draft, meta, _ = documents
    ensure(draft["id"] == meta["draft_id"] and draft["tracks"] and draft["duration"] > 0, "工程信息不完整。")
    materials = draft["materials"]
    ensure(not any(value for field, value in materials.items() if field not in {"texts", "videos", "speeds", "audios"}),
           "只支持当前编辑器的分层工程。")
    references = set()
    for video in materials["videos"]:
        pattern = MOVIE if video["type"] == "video" else PICTURE if video["type"] == "photo" else None
        ensure(pattern and pattern.fullmatch(video["path"]) and not video.get("media_path"), "工程包含外部视频或图片。")
        references.add(video["path"])
    for audio in materials.get("audios", []):
        ensure(audio["type"] == "extract_music" and AUDIO.fullmatch(audio["path"]) and
               not audio.get("media_path"), "工程包含外部音频。")
        references.add(audio["path"])
    ensure(references == {name for name in names if name.startswith("Materials/")}, "素材引用不完整。")
    return checks, documents


def relocate(documents, folder, cover):
    draft, meta, report = documents
    project_id = str(uuid.uuid4()).upper()
    now = time.time_ns() // 1000
    image = (folder / COVER).as_posix() if cover else ""
    draft.update(id=project_id, name=folder.name, static_cover_image_path=image,
                 create_time=now // 1000000, update_time=now // 1000000)
    meta.update(draft_id=project_id, draft_name=folder.name, draft_root_path=folder.parent.as_posix(),
                draft_fold_path=folder.as_posix(), draft_json_file=(folder / DOCS[0]).as_posix(),
                draft_cover=image, tm_draft_create=now, tm_draft_modified=now)
    for kind in ("videos", "audios"):
        for item in draft["materials"].get(kind, []):
            item["path"] = str(folder / item["path"])
    fonts = Path(os.environ.get("WINDIR", "C:/Windows")) / "Fonts"
    for item in draft["materials"]["texts"]:
        payload = json.loads(item["content"])
        for style in payload["styles"]:
            font = fonts / ("msyhbd.ttc" if style.get("bold") else "msyh.ttc")
            if font.is_file():
                style["font"] = {"path": font.as_posix(), "id": ""}
            else:
                style.pop("font", None)
        item["content"] = encode(payload).decode("utf-8")
    report["app_verified"] = False


def restore(source, parent):
    parent = Path(parent).resolve(strict=True)
    ensure(parent.is_dir() and not str(parent).startswith(("//", "\\\\")), "请选择现有的本机草稿根目录。")
    markers = ('draft_content.json', 'draft_info.json', 'draft_meta_info.json', 'draft_settings', 'draft_virtual_store.json', 'timeline_layout.json', 'draft_agency_config.json', 'Timelines')
    # A project may have been saved by a different version of the editor.
    for directory in (parent, *parent.parents):
        if any(os.path.lexists(directory / marker) for marker in markers):
            raise ValueError('选中的是已有剪映项目或项目内部目录，未写入文件。请返回剪映设置中指定的草稿根目录，与已有项目同级新建草稿。若要在原项目的「素材」里使用，请下载 MP4 并在原项目中导入。')
    with zipfile.ZipFile(source) as bundle:
        checks, documents = inspect_archive(bundle, parent)
        label = re.sub(r'[<>:"/\\|?*\x00-\x1f]', "_", str(documents[0]["name"]))[:48].strip(" .")
        folder = parent / ("动效-" + (label or "新草稿") + "-" + uuid.uuid4().hex[:10])
        ensure(not os.path.lexists(folder), "同名文件夹已存在，请再试一次。")
        relocate(documents, folder, COVER in checks)
        with tempfile.TemporaryDirectory(dir=parent) as temp:
            stage = Path(temp) / "project"
            (stage / "Materials").mkdir(parents=True)
            for name, digest in checks.items():
                if name in DOCS:
                    continue
                verifier = hashlib.sha256()
                with bundle.open(name) as reader, (stage / name).open("xb") as writer:
                    while True:
                        block = reader.read(1024 * 1024)
                        if not block:
                            break
                        verifier.update(block)
                        writer.write(block)
                ensure(verifier.hexdigest() == digest, "素材校验失败，请重新下载完整工程。")
            for name, value in zip(DOCS, documents):
                (stage / name).write_bytes(encode(value))
            ensure(not os.path.lexists(folder), "目标已存在，已停止写入。")
            stage.rename(folder)
    return folder


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("zip", nargs="?", help="网页导出的 ZIP 工程")
    cli.add_argument("parent", nargs="?", help="剪映设置中显示的草稿根目录")
    args = cli.parse_args()
    dialog = not (args.zip and args.parent)
    if dialog:
        try:
            import tkinter as tk
            from tkinter import filedialog, messagebox
            window = tk.Tk()
            window.withdraw()
        except Exception:
            cli.exit(1, "无法打开图形界面。请传入 ZIP 文件和草稿根目录两个参数。\n")
        if not args.zip:
            args.zip = filedialog.askopenfilename(title="选择网页导出的 ZIP 工程", filetypes=[("ZIP 工程", "*.zip")])
        if not args.zip:
            return
        args.parent = filedialog.askdirectory(title="选择剪映设置中的草稿根目录，不要进入已有项目", mustexist=True)
        if not args.parent:
            return
    try:
        folder = restore(args.zip, args.parent)
    except (ValueError, OSError, AttributeError, KeyError, TypeError, RuntimeError, zipfile.BadZipFile) as exc:
        if dialog:
            messagebox.showerror("未能恢复", str(exc))
            return
        cli.exit(1, "未能恢复工程。" + str(exc) + "\n")
    if dialog:
        messagebox.showinfo("恢复完成", "新建草稿目录\n" + str(folder) + "\n\n重启剪映后检查草稿。")
    else:
        print(folder)


if __name__ == "__main__":
    main()
