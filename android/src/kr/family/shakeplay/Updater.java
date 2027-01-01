package kr.family.shakeplay;
import java.io.*;
import java.net.*;
import java.security.MessageDigest;
import java.util.*;

/** 새 게임 파일을 받아 온다. 안드로이드 기능을 쓰지 않아서 컴퓨터에서도 시험할 수 있다.
 *  manifest.txt: "version N" / "minApp N" / "file <sha256> <크기> <이름>" 줄들 */
final class Updater {
  static final class Manifest { int version, minApp; final Map<String, String> files = new LinkedHashMap<String, String>(); }
  final String base; final File root;
  Updater(String base, File root) { this.base = base; this.root = root; }

  static boolean okName(String n) { return n.matches("[a-z0-9_-]+\\.(html|js|css)"); }

  static Manifest parse(String s) throws IOException {
    Manifest m = new Manifest();
    for (String line : s.split("\n")) {
      String[] p = line.trim().split(" +");
      if (p[0].equals("version")) m.version = Integer.parseInt(p[1]);
      else if (p[0].equals("minApp")) m.minApp = Integer.parseInt(p[1]);
      else if (p[0].equals("file")) { if (p.length != 4 || !okName(p[3]) || p[1].length() != 64) throw new IOException("bad line"); m.files.put(p[3], p[1]); }
    }
    if (m.version < 1 || !m.files.containsKey("index.html")) throw new IOException("bad manifest");
    return m;
  }

  static byte[] read(InputStream in, int max) throws IOException {
    try { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[16384]; int n; while ((n = in.read(b)) > 0) { o.write(b, 0, n); if (o.size() > max) throw new IOException("too big"); } return o.toByteArray(); } finally { in.close(); }
  }
  byte[] get(String name, String tag) throws IOException {
    HttpURLConnection c = (HttpURLConnection) new URL(base + name + "?" + tag).openConnection();
    c.setConnectTimeout(8000); c.setReadTimeout(15000); c.setUseCaches(false); c.setRequestProperty("Cache-Control", "no-cache");
    try { if (c.getResponseCode() != 200) throw new IOException("http " + c.getResponseCode()); return read(c.getInputStream(), 4 << 20); } finally { c.disconnect(); }
  }
  static String sha(byte[] b) throws IOException {
    try { StringBuilder s = new StringBuilder(); for (byte x : MessageDigest.getInstance("SHA-256").digest(b)) s.append(String.format("%02x", x)); return s.toString(); } catch (java.security.NoSuchAlgorithmException e) { throw new IOException(e); }
  }
  File dir(int v) { return new File(root, "game-" + v); }

  /** 새 버전이 있으면 모두 받고 확인한 뒤 그 번호를 돌려준다. 없으면 0. 하나라도 다르면 아무것도 바꾸지 않는다. */
  int fetch(int have, int app, int bad) throws IOException {
    Manifest m = parse(new String(get("manifest.txt", "t=" + System.currentTimeMillis()), "UTF-8"));
    if (m.version <= have || m.version == bad || m.minApp > app) return 0;
    File tmp = new File(root, "tmp"); wipe(tmp); if (!tmp.mkdirs()) throw new IOException("mkdir");
    for (Map.Entry<String, String> f : m.files.entrySet()) {
      byte[] b = get(f.getKey(), "v=" + m.version);
      if (!sha(b).equals(f.getValue())) throw new IOException("hash " + f.getKey());
      FileOutputStream o = new FileOutputStream(new File(tmp, f.getKey())); try { o.write(b); o.getFD().sync(); } finally { o.close(); }
    }
    File to = dir(m.version); wipe(to); if (!tmp.renameTo(to)) throw new IOException("rename");
    return m.version;
  }
  void keepOnly(int v) { File[] l = root.listFiles(); if (l != null) for (File f : l) if (!f.equals(dir(v))) wipe(f); }
  static void wipe(File f) { File[] l = f.listFiles(); if (l != null) for (File x : l) wipe(x); f.delete(); }
}
