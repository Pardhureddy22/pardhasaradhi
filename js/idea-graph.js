// idea-graph.js — Cytoscape graph initialization and interactions

let cy;

document.addEventListener('DOMContentLoaded', async () => {
  if (!(await requireAuth())) return;
  await renderDashboardSidebar('graph');
  
  const sessionName = await getSessionName();
  document.getElementById('userPill').innerHTML = `<span class="user-avatar-sm">${getInitials(sessionName)}</span><span>${sessionName}</span>`;

  await initGraph();
  
  document.getElementById('btnRelayout').addEventListener('click', () => {
    if (cy) cy.layout({ name: 'cola', animate: true, maxSimulationTime: 2000, nodeSpacing: 60, edgeLengthVal: 100 }).run();
  });

  // Search Logic
  document.getElementById('nodeSearch').addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase().trim();
    if (!cy) return;
    
    cy.elements().removeClass('cy-dimmed cy-highlighted');
    
    if (term === '') return;

    const matches = cy.nodes().filter(node => node.data('name').toLowerCase().includes(term));
    if (matches.length > 0) {
      cy.elements().addClass('cy-dimmed');
      matches.addClass('cy-highlighted');
      // If single match, zoom to it
      if (matches.length === 1) {
        cy.animate({ zoom: 1.5, center: { ele: matches[0] } }, { duration: 500 });
      }
    }
  });

  // Category Filter
  document.getElementById('graphFilter').addEventListener('change', (e) => {
    const val = e.target.value;
    if (!cy) return;

    if (val === 'all') {
      cy.elements().show();
    } else {
      // Show projects of category AND all non-project nodes connected to them
      const targetProjects = cy.nodes(`[type = "Project"][category = "${val}"]`);
      const relatedNodes = targetProjects.neighborhood().add(targetProjects);
      
      cy.elements().hide();
      relatedNodes.show();
      relatedNodes.connectedEdges().show();
    }
    cy.layout({ name: 'cola', animate: true, maxSimulationTime: 1500 }).run();
  });
});

async function initGraph() {
  document.getElementById('graphLoading').style.display = 'block';

  try {
    // Fetch nodes and edges from Supabase API endpoints
    const nodes = await getGraphNodes();
    const edges = await getGraphEdges();

    // Initialize Cytoscape
    cy = cytoscape({
      container: document.getElementById('cy'),
      elements: [...nodes, ...edges],

      style: [
        // Default Node Style
        {
          selector: 'node',
          style: {
            'label': 'data(name)',
            'text-valign': 'bottom',
            'text-halign': 'center',
            'text-margin-y': 8,
            'color': '#ffffff',
            'font-size': '12px',
            'font-family': 'Inter, sans-serif',
            'font-weight': 500,
            'text-wrap': 'wrap',
            'text-max-width': '120px',
            'width': 36,
            'height': 36,
            'background-color': '#777', // Default fallback
            'border-width': 2,
            'border-color': '#ffffff',
            'overlay-color': '#339af0',
            'overlay-opacity': 0,
            'transition-property': 'background-color, border-width',
            'transition-duration': '0.2s'
          }
        },
        // Entity specific colors
        {
          selector: 'node[type = "Project"]',
          style: {
            'background-color': '#4dabf7', // Blue
            'width': 48,
            'height': 48,
            'shape': 'hexagon'
          }
        },
        {
          selector: 'node[type = "Problem"]',
          style: {
            'background-color': '#ff6b6b', // Red
            'width': 56,
            'height': 56,
            'shape': 'round-rectangle',
            'font-size': '14px',
            'font-weight': 'bold'
          }
        },
        {
          selector: 'node[type = "Approach"]',
          style: {
            'background-color': '#51cf66', // Green
            'width': 40,
            'height': 40
          }
        },
        {
          selector: 'node[type = "Insight"]',
          style: {
            'background-color': '#fcc419', // Yellow
            'shape': 'diamond'
          }
        },
        {
          selector: 'node[type = "Question"]',
          style: {
            'background-color': '#cc5de8', // Purple
            'shape': 'triangle'
          }
        },
        // Selected node highlighting
        {
          selector: 'node:selected',
          style: {
            'border-width': 4,
            'border-color': '#fff',
            'overlay-opacity': 0.2
          }
        },
        // Edge Styling
        {
          selector: 'edge',
          style: {
            'width': 2,
            'line-color': '#4a4a5e',
            'target-arrow-color': '#4a4a5e',
            'target-arrow-shape': 'triangle',
            'curve-style': 'bezier',
            'label': 'data(label)',
            'font-size': '10px',
            'color': '#8e8ea0',
            'text-rotation': 'autorotate',
            'text-margin-y': -8,
            'text-background-opacity': 1,
            'text-background-color': '#0f0f13',
            'text-background-padding': 2,
            'text-background-shape': 'roundrectangle'
          }
        },
        {
          selector: 'edge:selected',
          style: {
            'line-color': '#339af0',
            'target-arrow-color': '#339af0',
            'width': 3
          }
        }
      ],

      // Initial layout using WebCola for physics spacing
      layout: {
        name: 'cola',
        animate: true,
        maxSimulationTime: 2000,
        nodeSpacing: 40,
        edgeLengthVal: 90
      },

      // Interaction settings
      wheelSensitivity: 0.2,
      minZoom: 0.1,
      maxZoom: 3
    });

    // Populate Categories
    const categories = [...new Set(nodes.filter(n => n.data.category).map(n => n.data.category))];
    const filterSelect = document.getElementById('graphFilter');
    categories.forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      filterSelect.appendChild(opt);
    });

    // Mount selection listeners for highlighting
    cy.on('select', 'node', function(evt){
      const node = evt.target;
      highlightNeighbors(node);
      openPanel(node.data());
    });

    cy.on('unselect', 'node', function(){
      cy.elements().removeClass('cy-dimmed cy-highlighted');
      closePanel();
    });

    cy.on('tap', function(evt){
      if(evt.target === cy){
        cy.elements().removeClass('cy-dimmed cy-highlighted');
        closePanel();
      }
    });

  } catch (error) {
    console.error("Failed to initialize graph:", error);
  } finally {
    document.getElementById('graphLoading').style.display = 'none';
  }
}

function highlightNeighbors(node) {
  cy.elements().removeClass('cy-dimmed cy-highlighted');
  cy.elements().addClass('cy-dimmed');
  
  const neighborhood = node.neighborhood().add(node);
  neighborhood.removeClass('cy-dimmed').addClass('cy-highlighted');
}

// Side Panel Interactions
function openPanel(data) {
  const panel = document.getElementById('graphPanel');
  panel.classList.add('active');
  
  document.getElementById('panelType').textContent = data.type;
  document.getElementById('panelTitle').textContent = data.name;

  let desc = '';
  let metaHtml = '';

  if (data.type === 'Project') {
    desc = 'A student initiative aiming to solve a specific problem.';
    metaHtml = `
      <div style="margin-bottom:8px"><strong>Category:</strong> ${data.category || 'N/A'}</div>
      <div style="margin-bottom:8px"><strong>Outcome:</strong> ${data.outcome || 'N/A'}</div>
      <div><strong>Year:</strong> ${data.year || 'N/A'}</div>
    `;
  } 
  else if (data.type === 'Problem') {
    desc = data.description || 'No description provided.';
  }
  else if (data.type === 'Approach') {
    desc = data.description || 'A technical or strategic path taken.';
  }
  else if (data.type === 'Insight') {
    desc = data.description || 'A learning discovered while building.';
    metaHtml = `<div><strong>Confidence:</strong> <span style="text-transform:capitalize">${data.confidence || 'Medium'}</span></div>`;
  }
  else if (data.type === 'Question') {
    desc = data.description || 'A challenge left unsolved.';
    metaHtml = `<div><strong>Status:</strong> <span style="text-transform:capitalize">${data.status || 'Open'}</span></div>`;
  }

  document.getElementById('panelDesc').textContent = desc;
  document.getElementById('panelMeta').innerHTML = metaHtml;
}

function closePanel() {
  document.getElementById('graphPanel').classList.remove('active');
  if (cy) {
    cy.elements().unselect();
  }
}
