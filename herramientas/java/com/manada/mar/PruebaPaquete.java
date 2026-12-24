package com.manada.mar;

import com.sun.net.httpserver.HttpServer;
import java.io.File;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.concurrent.atomic.AtomicInteger;

// Un GitHub de mentira que falla de todas las formas que falla el de verdad
public class PruebaPaquete {
    static void que(boolean ok, String m) { if (!ok) throw new AssertionError(m); System.out.println("bien: " + m); }
    public static void main(String[] a) throws Exception {
        final byte[] zip = Files.readAllBytes(Paths.get(a[0]));
        final String sha = a[1];
        final AtomicInteger n = new AtomicInteger();
        HttpServer s = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        s.setExecutor(java.util.concurrent.Executors.newCachedThreadPool());
        s.createContext("/", x -> {
            String p = x.getRequestURI().getPath();
            int i = n.getAndIncrement();
            if (i > 1) { x.sendResponseHeaders(200, zip.length); x.getResponseBody().write(zip); }
            else if (p.startsWith("/caido/")) x.sendResponseHeaders(429, -1);
            else if (p.startsWith("/viejo/")) { x.sendResponseHeaders(200, 5); x.getResponseBody().write("viejo".getBytes()); }
            else { x.sendResponseHeaders(200, zip.length); x.getResponseBody().write(zip, 0, 9000); }
            x.close();
        });
        s.start();
        String b = "http://127.0.0.1:" + s.getAddress().getPort();
        File d = new File(a[2]);
        for (String malo : new String[]{"/caido/", "/viejo/", "/corte/"}) {
            n.set(0);
            byte[] z = Paquete.traer(b + malo + "juego.zip", sha, Paquete.TOPE, 5);
            Paquete.abrir(z, sha, d);
            que(n.get() == 3 && new File(d, "index.html").isFile() && new File(d, "voces.js").isFile(), malo + " falla dos veces y a la tercera entra");
        }
        n.set(-9);
        try { Paquete.traer(b + "/viejo/juego.zip", sha, Paquete.TOPE, 5); que(false, "aceptó una copia vieja"); }
        catch (IOException e) { que(e.getMessage().contains("dañado"), "una copia que no coincide nunca se instala"); }
        Paquete.borrar(d);
        s.stop(0);
        System.exit(0);
    }
}
