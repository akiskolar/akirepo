package com.aklilu.portfolio.project;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.data.domain.Sort;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ProjectController.class)
class ProjectControllerTest {
    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ProjectRepository projects;

    @Test
    void listsProjectsInDisplayOrder() throws Exception {
        Project project = new Project(
            "Angular Progressive Web App",
            "Installable web experience.",
            "https://github.com/akiskolar/angular-progressive-web-app",
            "pwa",
            true,
            1
        );
        project.setId("project-1");
        when(projects.findAll(Sort.by(Sort.Direction.ASC, "sortOrder"))).thenReturn(List.of(project));

        mockMvc.perform(get("/api/projects"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].id").value("project-1"))
            .andExpect(jsonPath("$[0].title").value("Angular Progressive Web App"))
            .andExpect(jsonPath("$[0].visual").value("pwa"))
            .andExpect(jsonPath("$[0].featured").value(true))
            .andExpect(jsonPath("$[0].sortOrder").value(1));

        verify(projects).findAll(Sort.by(Sort.Direction.ASC, "sortOrder"));
    }

    @Test
    void returnsAnEmptyArrayWhenNoProjectsExist() throws Exception {
        when(projects.findAll(Sort.by(Sort.Direction.ASC, "sortOrder"))).thenReturn(List.of());

        mockMvc.perform(get("/api/projects"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$").isArray())
            .andExpect(jsonPath("$").isEmpty());
    }
}
