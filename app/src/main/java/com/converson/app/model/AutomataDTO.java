package com.converson.app.model;

import java.util.*;

public class AutomataDTO {

    public String nombre;

    public Set<String> estados = new HashSet<>();

    public Set<String> alfabeto = new HashSet<>();

    public Map<String, Map<String, Set<String>>> transiciones = new HashMap<>();

    public String estadoInicial;

    public Set<String> estadosFinales = new HashSet<>();
}