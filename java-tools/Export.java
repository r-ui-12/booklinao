import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;

/** BookLinao export tool: saves the library's data as CSV files (no personal data). */
public class Export {
    public static void main(String[] args) throws Exception {
        String url = need("SUPABASE_URL");
        String key = need("SUPABASE_SERVICE_ROLE_KEY");

        Map<String, String> tables = new LinkedHashMap<>();
        tables.put("books", "books?select=book_id,isbn,title,author,publisher,publication_year,genre,accession_number,total_copies,available_copies,date_added&order=title");
        tables.put("loans", "loans?select=loan_id,book_id,borrow_date,due_date,return_date,status&order=borrow_date");
        tables.put("reservations", "reservations?select=reservation_id,book_id,reservation_date,status,queue_position&order=reservation_date");
        tables.put("patrons", "patrons?select=digital_card_number,registered_date,status,id_verified_in_person&order=registered_date");

        Path dir = Paths.get("backups", LocalDate.now().toString());
        Files.createDirectories(dir);
        HttpClient http = HttpClient.newHttpClient();

        for (Map.Entry<String, String> t : tables.entrySet()) {
            StringBuilder out = new StringBuilder();
            int total = 0;
            for (int offset = 0; ; offset += 1000) {
                HttpRequest req = HttpRequest.newBuilder(URI.create(
                        url + "/rest/v1/" + t.getValue() + "&limit=1000&offset=" + offset))
                        .header("apikey", key)
                        .header("Authorization", "Bearer " + key)
                        .header("Accept", "text/csv")
                        .build();
                HttpResponse<String> res = http.send(req, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
                if (res.statusCode() != 200) {
                    throw new IOException(t.getKey() + ": HTTP " + res.statusCode() + " " + res.body());
                }
                String body = res.body();
                int nl = body.indexOf('\n');
                String rows = nl < 0 ? "" : body.substring(nl + 1);
                if (offset == 0) out.append(nl < 0 ? body : body.substring(0, nl + 1));
                out.append(rows);
                int count = rows.isBlank() ? 0 : (int) rows.lines().count();
                total += count;
                if (count < 1000) break;
            }
            Files.writeString(dir.resolve(t.getKey() + ".csv"), out.toString(), StandardCharsets.UTF_8);
            System.out.println(t.getKey() + ": " + total + " row(s) saved");
        }
        System.out.println("Done. Files are in " + dir.toAbsolutePath());
    }

    private static String need(String name) {
        String v = System.getenv(name);
        if (v == null || v.isBlank()) {
            System.err.println("Missing environment variable " + name);
            System.exit(1);
        }
        return v.trim();
    }
}