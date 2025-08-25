import { useState, useCallback } from 'react';
import { FormField, DragEndEvent, FieldPosition } from './FormBuilderTypes';

export const useDragAndDrop = (
  formFields: FormField[],
  setFormFields: React.Dispatch<React.SetStateAction<FormField[]>>,
  findFieldById: (fields: FormField[], id: string) => FormField | null
) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draggedField, setDraggedField] = useState<FormField | null>(null);

  // Get field position information
  const getFieldPosition = useCallback((
    fields: FormField[],
    targetId: string,
    parentId?: string
  ): FieldPosition | null => {
    for (let i = 0; i < fields.length; i++) {
      if (fields[i].id === targetId) {
        return { index: i, parent: parentId };
      }
      if (fields[i].children) {
        const found = getFieldPosition(fields[i].children, targetId, fields[i].id);
        if (found) return found;
      }
    }
    return null;
  }, []);

  // Check if dropping field into itself or its descendants
  const isDescendant = useCallback((parentId: string, childId: string, fields: FormField[]): boolean => {
    const parent = findFieldById(fields, parentId);
    if (!parent?.children) return false;
    
    return parent.children.some(child => 
      child.id === childId || 
      (child.type === "section" && isDescendant(child.id, childId, fields))
    );
  }, [findFieldById]);

  // Remove field from its current position
  const removeField = useCallback((fields: FormField[], fieldId: string): { fields: FormField[], removedField: FormField | null } => {
    let removedField: FormField | null = null;
    
    const newFields = fields.reduce((acc: FormField[], field) => {
      if (field.id === fieldId) {
        removedField = field;
        return acc; // Skip this field (remove it)
      }
      
      if (field.children) {
        const childResult = removeField(field.children, fieldId);
        if (childResult.removedField) {
          removedField = childResult.removedField;
        }
        return [...acc, { ...field, children: childResult.fields }];
      }
      
      return [...acc, field];
    }, []);
    
    return { fields: newFields, removedField };
  }, []);

  // Insert field at specific position
  const insertField = useCallback((
    fields: FormField[], 
    field: FormField, 
    targetPosition: { index: number, parentId?: string }
  ): FormField[] => {
    if (!targetPosition.parentId) {
      // Insert at root level
      const newFields = [...fields];
      newFields.splice(targetPosition.index, 0, { ...field, parentId: undefined });
      return newFields;
    }
    
    // Insert into specific section
    return fields.map(f => {
      if (f.id === targetPosition.parentId && f.type === "section") {
        const newChildren = [...(f.children || [])];
        newChildren.splice(targetPosition.index, 0, { ...field, parentId: targetPosition.parentId });
        return { ...f, children: newChildren };
      } else if (f.children) {
        return { ...f, children: insertField(f.children, field, targetPosition) };
      }
      return f;
    });
  }, []);

  // Handle drag start
  const handleDragStart = useCallback((event: { active: { id: string } }) => {
    const activeId = event.active.id as string;
    const draggedField = findFieldById(formFields, activeId);
    
    setActiveId(activeId);
    setDraggedField(draggedField);
  }, [formFields, findFieldById]);

  // Handle drag end
  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setDraggedField(null);

    if (!over || active.id === over.id) {
      return;
    }

    const activeId = active.id as string;
    const overId = over.id as string;

    // Find the dragged field
    const draggedField = findFieldById(formFields, activeId);
    if (!draggedField) return;

    // Prevent dropping a section inside itself or its descendants
    if (draggedField.type === "section") {
      if (activeId === overId || isDescendant(activeId, overId, formFields)) {
        return;
      }
    }

    setFormFields((currentFields) => {
      // Get positions
      const activePos = getFieldPosition(currentFields, activeId);
      const overPos = getFieldPosition(currentFields, overId);

      if (!activePos || !overPos) return currentFields;

      // Get section information from DOM for more accurate placement
      const overElement = document.querySelector(`[data-field-id="${overId}"]`);
      const overSection = overElement?.closest("[data-section-id]");
      const overSectionId = overSection?.getAttribute("data-section-id");

      // Remove the dragged field from its current position
      const { fields: fieldsWithoutDragged, removedField } = removeField(currentFields, activeId);
      
      if (!removedField) return currentFields;

      // Determine where to insert the field
      let insertIndex = overPos.index;
      let targetParentId = overSectionId || overPos.parent;

      // If we're dragging over a section header, insert at the beginning of that section
      if (overId === overSectionId) {
        insertIndex = 0;
        targetParentId = overId;
      } else {
        // If dragging over a field in a section, insert after that field in the same section
        const isDraggingDown = activePos.parent === overPos.parent && activePos.index < overPos.index;
        
        if (isDraggingDown) {
          // When dragging down, insert after the target
          insertIndex = overPos.index;
        } else {
          // When dragging up, insert before the target  
          insertIndex = overPos.index;
        }
      }

      // Clean up parentId for the field being moved
      const fieldToInsert = { 
        ...removedField, 
        parentId: targetParentId || undefined 
      };

      // Insert the field at the new position
      return insertField(fieldsWithoutDragged, fieldToInsert, { 
        index: insertIndex, 
        parentId: targetParentId || undefined 
      });
    });
  }, [formFields, findFieldById, isDescendant, getFieldPosition, removeField, insertField]);

  // Handle drag cancel
  const handleDragCancel = useCallback(() => {
    setActiveId(null);
    setDraggedField(null);
  }, []);

  return {
    activeId,
    draggedField,
    handleDragStart,
    handleDragEnd,
    handleDragCancel
  };
};

export type DragAndDropHook = ReturnType<typeof useDragAndDrop>;