package com.cdss.t2d.rules.config;

import org.kie.api.KieServices;
import org.kie.api.builder.KieBuilder;
import org.kie.api.builder.KieFileSystem;
import org.kie.api.builder.Message;
import org.kie.api.builder.Results;
import org.kie.api.runtime.KieContainer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Configuration
public class DroolsConfig {

    private static final Logger log = LoggerFactory.getLogger(DroolsConfig.class);
    private static final Pattern PACKAGE_PATTERN = Pattern.compile("package\\s+([a-zA-Z0-9_.]+);");

    @Bean
    public KieContainer kieContainer() throws IOException {
        return createKieContainer();
    }

    public static KieContainer createKieContainer() throws IOException {
        log.info("Initializing Drools KIE Rule Engine (AACE 2026 Consensus Guidelines)...");
        KieServices kieServices = KieServices.Factory.get();
        KieFileSystem kieFileSystem = kieServices.newKieFileSystem();

        PathMatchingResourcePatternResolver resolver = new PathMatchingResourcePatternResolver();
        Resource[] drlResources = resolver.getResources("classpath*:rules/**/*.drl");
        log.info("Found {} Drools DRL rule files to load.", drlResources.length);

        for (Resource resource : drlResources) {
            byte[] content;
            try (InputStream is = resource.getInputStream()) {
                content = is.readAllBytes();
            }

            String dsl = new String(content, StandardCharsets.UTF_8);
            String pkg = "com.cdss.t2d.rules";
            Matcher matcher = PACKAGE_PATTERN.matcher(dsl);
            if (matcher.find()) {
                pkg = matcher.group(1);
            }

            String path = "src/main/resources/" + pkg.replace('.', '/') + "/" + resource.getFilename();
            log.info("Registering Drools DRL: {} -> {}", resource.getFilename(), path);
            // Drools compiles rule consequences with the platform charset (Cp1252 on Windows), which turns
            // "–", "≥", "≤" into "â€“", "â‰¥"... Escaping non-ASCII as \\uXXXX makes the source pure ASCII.
            kieFileSystem.write(path, escapeNonAscii(dsl).getBytes(StandardCharsets.US_ASCII));
        }

        KieBuilder kieBuilder = kieServices.newKieBuilder(kieFileSystem);
        kieBuilder.buildAll();

        Results results = kieBuilder.getResults();
        if (results.hasMessages(Message.Level.ERROR)) {
            log.error("Drools rule compilation errors:\n{}", results.getMessages());
            throw new IllegalStateException("Drools compilation failed: " + results.getMessages());
        }

        log.info("Drools KIE Container successfully compiled and initialized with all clinical rules.");
        return kieServices.newKieContainer(kieServices.getRepository().getDefaultReleaseId());
    }

    /** Replaces every non-ASCII character with a Java unicode escape (e.g. "≥" -> "\u2265"). */
    static String escapeNonAscii(String text) {
        StringBuilder sb = new StringBuilder(text.length());
        for (int i = 0; i < text.length(); i++) {
            char c = text.charAt(i);
            if (c < 128) {
                sb.append(c);
            } else {
                sb.append(String.format("\\u%04x", (int) c));
            }
        }
        return sb.toString();
    }
}
