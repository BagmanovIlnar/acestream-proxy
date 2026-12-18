FROM rust:1-bookworm AS build
# bookworm = runtime base: rust:1 (trixie, glibc>=2.39) binaries crash on bookworm-slim (glibc 2.36)
WORKDIR /app
COPY . .
RUN cargo build --release --locked

FROM debian:bookworm-slim
RUN apt-get update \
    && apt-get install -y --no-install-recommends ffmpeg ca-certificates \
    && rm -rf /var/lib/apt/lists/*
# веб-интерфейс — внутри бинарника (src/assets.rs): кнопка «Обновить» подменяет только бинарник, интерфейс должен приезжать с ним
COPY --from=build /app/target/release/acestream-proxy /usr/local/bin/acestream-proxy
ENV TMP_DIR=/tmp/acestream-proxy
EXPOSE 8080
ENTRYPOINT ["acestream-proxy"]
