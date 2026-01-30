# Horarios Colegio

## Descripción
Aplicación web para la gestión y visualización de horarios escolares. Permite administrar asignaturas, docentes y grupos, validando reglas de negocio como la carga horaria semanal y evitando conflictos de horarios.

### Características Principales
*   Gestión de grados (6° a 11°) y grupos.
*   Registro de asignaturas y docentes.
*   Asignación de horarios con validación de conflictos.
*   Visualización de horarios por grupo y por docente.
*   Control de horas semanales por grado.
*   Exportación de horarios (funcionalidad sugerida por dependencias como `jspdf`).

## Tecnologías Utilizadas
*   **Frontend**: React + Vite
*   **Estilos**: CSS3 (Variables CSS, Diseño Flexbox/Grid)
*   **Utilidades**: 
    *   `uuid` para generación de identificadores únicos.
    *   `html2canvas` y `jspdf` para generación de reportes/impresión.

## Cómo ejecutar el proyecto localmente

Sigue estos pasos para instalar y ejecutar la aplicación en tu máquina local:

### Prerrequisitos
Asegúrate de tener instalado [Node.js](https://nodejs.org/) (versión recomendada LTS).

### Pasos

1.  **Clonar el repositorio** (si aplica) o navegar a la carpeta del proyecto.

2.  **Instalar dependencias**:
    Ejecuta el siguiente comando en la terminal para instalar todas las librerías necesarias:
    ```bash
    npm install
    ```

3.  **Iniciar el servidor de desarrollo**:
    Para correr la aplicación en modo desarrollo, usa:
    ```bash
    npm run dev
    ```
    Esto iniciará el servidor local, generalmente en `http://localhost:5173`.

4.  **Construir para producción**:
    Si deseas generar los archivos optimizados para producción:
    ```bash
    npm run build
    ```

## Estructura del Proyecto
*   `/src`: Contiene el código fuente de la aplicación (componentes, estilos, lógica).
*   `/public`: Archivos estáticos públicos.
*   `idea_horarios.md`: Documento con las reglas de negocio y requerimientos funcionales detallados.
