package com.manada.mar;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

// Descargar, comprobar y abrir una versión del juego. Sin nada de Android, para poder probarlo en el computador.
final class Paquete {
    static final int TOPE = 80 * 1024 * 1024;

    static byte[] leer(InputStream in, int tope) throws IOException {
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        byte[] buf = new byte[16384];
        int n;
        while ((n = in.read(buf)) > 0) {
            b.write(buf, 0, n);
            if (b.size() > tope) throw new IOException("archivo demasiado grande");
        }
        return b.toByteArray();
    }

    static byte[] bajar(String url, int tope) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(30000);
        c.setUseCaches(false);
        try {
            if (c.getResponseCode() != 200) throw new IOException("respuesta " + c.getResponseCode());
            try (InputStream in = c.getInputStream()) { return leer(in, tope); }
        } finally { c.disconnect(); }
    }

    // Hasta tres intentos. Con sha, una copia atrasada o cortada no vale y se sigue buscando.
    static byte[] traer(String url, String sha, int tope, int espera) throws Exception {
        Exception ultimo = null;
        for (int vuelta = 0; vuelta < 3; vuelta++) {
            if (vuelta > 0) Thread.sleep(espera * vuelta);
            try {
                byte[] b = bajar(url, tope);
                if (sha != null) comprobar(b, sha);
                return b;
            } catch (IOException e) { ultimo = e; }
        }
        throw ultimo;
    }

    static void comprobar(byte[] b, String sha) throws Exception {
        StringBuilder h = new StringBuilder();
        for (byte x : MessageDigest.getInstance("SHA-256").digest(b)) h.append(String.format("%02x", x));
        if (!h.toString().equalsIgnoreCase(sha)) throw new IOException("el archivo llegó dañado");
    }

    static void abrir(byte[] zip, String sha, File destino) throws Exception {
        comprobar(zip, sha);
        borrar(destino);
        String raiz = destino.getCanonicalPath() + File.separator;
        int total = 0;
        try (ZipInputStream z = new ZipInputStream(new ByteArrayInputStream(zip))) {
            ZipEntry e;
            while ((e = z.getNextEntry()) != null) {
                File f = new File(destino, e.getName());
                if (!f.getCanonicalPath().startsWith(raiz)) throw new IOException("ruta no permitida");
                if (e.isDirectory()) continue;
                byte[] d = leer(z, TOPE);
                if ((total += d.length) > TOPE) throw new IOException("archivo demasiado grande");
                File p = f.getParentFile();
                if (!p.isDirectory() && !p.mkdirs()) throw new IOException("no hay espacio");
                try (FileOutputStream o = new FileOutputStream(f)) { o.write(d); o.getFD().sync(); }
            }
        }
        if (!new File(destino, "index.html").isFile()) throw new IOException("falta el juego en el archivo");
    }

    static void borrar(File f) {
        File[] h = f.listFiles();
        if (h != null) for (File x : h) borrar(x);
        f.delete();
    }
}
