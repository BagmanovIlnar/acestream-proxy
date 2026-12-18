// Веб-интерфейс внутри бинарника: кнопка «Обновить» (api::update_apply) подменяет только бинарник —
// файлы интерфейса должны приезжать вместе с ним. В debug-сборке их раздаёт ServeDir с диска (main.rs): править без пересборки.
// (путь, содержимое); тест следит, чтобы в public/ не появилось файла, не перечисленного здесь.
static ASSETS: &[(&str, &[u8])] = &[
    ("index.html", include_bytes!("../public/index.html")),
    ("css/shell.css", include_bytes!("../public/css/shell.css")),
    ("js/api.js", include_bytes!("../public/js/api.js")),
    ("js/app.js", include_bytes!("../public/js/app.js")),
    ("js/channels.js", include_bytes!("../public/js/channels.js")),
    ("js/clients.js", include_bytes!("../public/js/clients.js")),
    ("js/header.js", include_bytes!("../public/js/header.js")),
    ("js/player.js", include_bytes!("../public/js/player.js")),
    ("js/streams.js", include_bytes!("../public/js/streams.js")),
    ("js/styles.js", include_bytes!("../public/js/styles.js")),
    ("js/update.js", include_bytes!("../public/js/update.js")),
    ("js/vendor/hls.min.js", include_bytes!("../public/js/vendor/hls.min.js")),
];

fn mime(path: &str) -> &'static str {
    match path.rsplit('.').next() {
        Some("html") => "text/html; charset=utf-8",
        Some("css") => "text/css; charset=utf-8",
        _ => "text/javascript; charset=utf-8", // остальное в public/ — только скрипты
    }
}

pub async fn serve(uri: axum::http::Uri) -> axum::response::Response {
    use axum::http::{StatusCode, header};
    use axum::response::IntoResponse;
    let path = uri.path().trim_start_matches('/');
    let path = if path.is_empty() { "index.html" } else { path };
    match ASSETS.iter().find(|a| a.0 == path) {
        Some((p, body)) => (
            [(header::CONTENT_TYPE, mime(p)), (header::CACHE_CONTROL, "no-cache")],
            *body,
        )
            .into_response(),
        None => StatusCode::NOT_FOUND.into_response(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_public_file_is_embedded() {
        fn walk(d: &std::path::Path, out: &mut Vec<String>) {
            for e in std::fs::read_dir(d).unwrap() {
                let e = e.unwrap();
                if e.file_type().unwrap().is_dir() {
                    walk(&e.path(), out)
                } else {
                    out.push(e.path().to_string_lossy().replace('\\', "/"))
                }
            }
        }
        let mut files = vec![];
        walk("public".as_ref(), &mut files);
        files.retain(|f| !f.ends_with(".DS_Store"));
        files.sort();
        let mut listed: Vec<_> = ASSETS.iter().map(|a| format!("public/{}", a.0)).collect();
        listed.sort();
        assert_eq!(files, listed, "новый файл в public/ — добавь в ASSETS");
        assert_eq!(mime("a.html"), "text/html; charset=utf-8");
        assert_eq!(mime("x/y.js"), "text/javascript; charset=utf-8");
    }
}
